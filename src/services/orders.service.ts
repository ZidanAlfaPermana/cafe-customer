import { randomBytes } from "crypto";
import { FindOptionsOrder, FindOptionsWhere, ILike, In, LessThan, Repository } from "typeorm";
import { Menus, Orders, OrderStatus, PaymentMethod, Tables } from "../entities";
import { SORT_ORDERS } from "../dto/orders.dto";
import { ValidationError, NotFoundError } from "../utils/AppError";
import { escapeLike, ListQuery } from "../utils/pagination";
import { hanyaYangDiisi } from "./user.service";

const BATAS_BAYAR_MS = 15 * 60 * 1000;
const TAMPIL_SETELAH_SELESAI_MS = 10 * 60 * 1000;

const ALUR_STATUS: Record<OrderStatus, OrderStatus[]> = {
    WAITING_PAYMENT: ["PAID", "EXPIRED", "CANCELED"],
    PAID: ["PREPARING"],
    PREPARING: ["COMPLETED"],
    COMPLETED: [],
    EXPIRED: [],
    CANCELED: []
};

export interface OrdersBody {
    tableId: string;
    idempotencyKey: string;
    customerName: string;
    customerNote?: string;
    paymentMethod: PaymentMethod;
    items: { menuId: string; qty: number; note?: string }[];
}

export class OrdersService {
    constructor(
        private readonly ordersRepo: Repository<Orders>,
        private readonly menusRepo: Repository<Menus>,
        private readonly tablesRepo: Repository<Tables>,
    ) {}
    async batalkanOrderKedaluwarsa() {
        const hasil = await this.ordersRepo.update(
            { status: "WAITING_PAYMENT", expiresAt: LessThan(new Date()) },
            { status: "EXPIRED", finishedAt: () => "expires_at" },
        );
        return hasil.affected ?? 0;
    }

    async getSemuaOrders(lq: ListQuery, filter: { status?: OrderStatus; tableId?: string } = {}) {
        await this.batalkanOrderKedaluwarsa();
        const dasar: FindOptionsWhere<Orders> = hanyaYangDiisi({
            status: filter.status,
            tableId: filter.tableId,
        }) as FindOptionsWhere<Orders>;
        const where = lq.q
            ? { ...dasar, orderCode: ILike(`%${escapeLike(lq.q)}%`) }
            : dasar;

        const sortBy = SORT_ORDERS.find(k => k === lq.sortBy) ?? "createdAt";
        const order = { [sortBy]: lq.order, id: "ASC" } as FindOptionsOrder<Orders>;

        const [data, total] = await this.ordersRepo.findAndCount({
            where,
            relations: { table: true, items: true },
            order,
            skip: (lq.page - 1) * lq.limit,
            take: lq.limit,
        });

        return { data, total, page: lq.page, limit: lq.limit };
    }

    async getOrdersById(id: string) {
        await this.batalkanOrderKedaluwarsa();
        const data = await this.ordersRepo.findOne({ where: { id }, relations: { items: true, table: true } });
        if (!data) throw new NotFoundError("Orders");
        return data;
    }

    async getOrdersUntukPelanggan(id: string, sessionId: unknown) {
        const order = await this.getOrdersById(id);
        const tersembunyi = order.finishedAt !== null
            && Date.now() - order.finishedAt.getTime() > TAMPIL_SETELAH_SELESAI_MS;
        if (order.sessionId !== sessionId || tersembunyi) throw new NotFoundError("Orders");
        return order;
    }

    async buatOrders(data: OrdersBody, sessionId: string) {
        const sudahAda = await this.ordersRepo.findOne({
            where: { idempotencyKey: data.idempotencyKey, sessionId },
            relations: { items: true },
        });
        if (sudahAda) return this.getOrdersById(sudahAda.id);

        const meja = await this.tablesRepo.findOneBy({ id: data.tableId, is_active: true });
        if (!meja) throw new ValidationError([{ field: "tableId", pesan: "Meja tidak ditemukan atau tidak aktif" }]);
        if (!data.items?.length) throw new ValidationError([{ field: "items", pesan: "Pesanan tidak boleh kosong" }]);

        const menus = await this.menusRepo.findBy({
            id: In(data.items.map(i => i.menuId)),
            isAvailable: true,
        });

        const items = data.items.map(item => {
            const menu = menus.find(m => m.id === item.menuId);
            if (!menu) throw new ValidationError([{ field: "items", pesan: `Menu ${item.menuId} tidak tersedia` }]);
            return {
                menuId: menu.id,
                menuNameSnapshot: menu.name,
                unitPrice: menu.price,
                qty: item.qty,
                subtotal: menu.price * item.qty,
                note: item.note ?? null,
            };
        });

        const totalAmount = items.reduce((jumlah, i) => jumlah + i.subtotal, 0);
        if (totalAmount > 2_147_483_647) {
            throw new ValidationError([{ field: "items", pesan: "Total pesanan terlalu besar" }]);
        }

        const tersimpan = await this.ordersRepo.save(this.ordersRepo.create({
            orderCode: `ORD-${randomBytes(4).toString("hex").toUpperCase()}`,
            tableId: meja.id,
            customerName: data.customerName,
            customerNote: data.customerNote ?? null,
            sessionId,
            idempotencyKey: data.idempotencyKey,
            paymentMethod: data.paymentMethod,
            status: "WAITING_PAYMENT"/*data.paymentMethod === "CASH" ? "WAITING_CASH_PAYMENT" : "WAITING_QRIS_PAYMENT"*/,
            totalAmount,
            expiresAt: new Date(Date.now() + BATAS_BAYAR_MS),
            items,
        }));
        return this.getOrdersById(tersimpan.id);
    }

    async updateStatusOrders(id: string, status: OrderStatus) {
        const order = await this.getOrdersById(id);
        if (status === "PAID" && order.status === "EXPIRED") {
            throw new ValidationError([{ field: "status", pesan: "Batas waktu pembayaran sudah lewat, order dibatalkan" }]);
        }
        if (!ALUR_STATUS[order.status].includes(status)) {
            throw new ValidationError([{ field: "status", pesan: `Tidak bisa dari ${order.status} ke ${status}` }]);
        }
        order.status = status;
        if (status === "PAID") order.paidAt = new Date();
        if (ALUR_STATUS[status].length === 0) order.finishedAt = new Date();
        return this.ordersRepo.save(order);
    }

    async hapusOrders(id: string) {
        const result = await this.ordersRepo.delete(id);
        if (!result.affected) throw new NotFoundError("Orders");
    }
}
