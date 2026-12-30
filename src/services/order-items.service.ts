import { FindOptionsOrder, FindOptionsWhere, ILike, Repository } from "typeorm";
import { OrderItems } from "../entities";
import { SORT_ORDER_ITEMS } from "../dto/order-items.dto";
import { NotFoundError } from "../utils/AppError";
import { escapeLike, ListQuery } from "../utils/pagination";
import { hanyaYangDiisi } from "./user.service";

export class OrderItemsService {
    constructor(private readonly orderItemsRepo: Repository<OrderItems>) {}

    async getSemuaOrderItems(lq: ListQuery, filter: { orderId?: string } = {}) {
        const dasar: FindOptionsWhere<OrderItems> = hanyaYangDiisi({
            orderId: filter.orderId,
        }) as FindOptionsWhere<OrderItems>;
        const where = lq.q
            ? { ...dasar, menuNameSnapshot: ILike(`%${escapeLike(lq.q)}%`) }
            : dasar;

        const sortBy = SORT_ORDER_ITEMS.find(k => k === lq.sortBy) ?? "menuNameSnapshot";
        const order = { [sortBy]: lq.order, id: "ASC" } as FindOptionsOrder<OrderItems>;

        const [data, total] = await this.orderItemsRepo.findAndCount({
            where,
            order,
            skip: (lq.page - 1) * lq.limit,
            take: lq.limit,
        });

        return { data, total, page: lq.page, limit: lq.limit };
    }

    async getOrderItemsById(id: string) {
        const data = await this.orderItemsRepo.findOne({ where: { id } });
        if (!data) throw new NotFoundError("OrderItems");
        return data;
    }
}
