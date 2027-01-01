import { FindOptionsOrder, FindOptionsWhere, ILike, Repository } from "typeorm";
import {MenuLikes, Menus} from "../entities";
import { SORT_MENUS } from "../dto/menus.dto";
import { NotFoundError } from "../utils/AppError";
import { escapeLike, ListQuery } from "../utils/pagination";
import { hapusGambarMenu, simpanGambarMenu } from "../utils/gambar";
import { hanyaYangDiisi } from "./user.service";

export interface MenusBody {
    name: string;
    description?: string;
    price: number;
    isAvailable?: boolean;
    categoryId?: string | null;
}

export class MenusService {
    constructor(
        private readonly menusRepo: Repository<Menus>,
        private readonly likesRepo: Repository<MenuLikes>
    ) {}

    private async sisipkanJumlahSuka(data: Menus[]): Promise<(Menus & { likeCount: number })[]> {
        if (data.length === 0) return [];

        const ids = data.map((m) => m.id);
        const rows = await this.likesRepo
            .createQueryBuilder('like')
            .select('like.menuId', 'menuId')
            .addSelect('COUNT(*)', 'count')
            .where('like.menuId IN (:...ids)', { ids })
            .groupBy('like.menuId')
            .getRawMany<{ menuId: string; count: string }>();

        const likeMap = new Map(rows.map((r) => [r.menuId, Number(r.count)]));

        return data.map((m) =>
            Object.assign(m, { likeCount: likeMap.get(m.id) ?? 0 }),
        );
    }

    async getSemuaMenus(
        lq: ListQuery,
        filter: { isAvailable?: boolean; categoryId?: string } = {},
    ) {
        const dasar: FindOptionsWhere<Menus> = hanyaYangDiisi({
            isAvailable: filter.isAvailable,
            categoryId: filter.categoryId,
        }) as FindOptionsWhere<Menus>;
        const where = lq.q
            ? { ...dasar, name: ILike(`%${escapeLike(lq.q)}%`) }
            : dasar;

        if (lq.sortBy === 'popular' || lq.sortBy === 'terjual') {
            return this.getMenusBerperingkat(lq, where, lq.sortBy);
        }

        const sortBy = SORT_MENUS.find((k) => k === lq.sortBy) ?? 'createdAt';
        const order = { [sortBy]: lq.order, id: 'ASC' } as FindOptionsOrder<Menus>;

        const [data, total] = await this.menusRepo.findAndCount({
            where,
            order,
            skip: (lq.page - 1) * lq.limit,
            take: lq.limit,
        });

        const dataDenganSuka = await this.sisipkanJumlahSuka(data);

        return { data: dataDenganSuka, total, page: lq.page, limit: lq.limit };
    }

    async getMenusById(id: string) {
        const data = await this.menusRepo.findOne({ where: { id } });
        if (!data) throw new NotFoundError("Menus");
        return data;
    }

    private async getMenusBerperingkat(
        lq: ListQuery,
        where: FindOptionsWhere<Menus>,
        jenis: "popular" | "terjual",
    ) {
        const terjual = `COALESCE((SELECT SUM(oi.qty) FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      WHERE oi.menu_id = m.id AND o.status IN ('PAID', 'PREPARING', 'COMPLETED')
        AND o.paid_at >= :sejak), 0)`;
        const suka = `(SELECT COUNT(*) FROM menu_likes l WHERE l.menu_id = m.id AND l.created_at >= :sejak)`;
        const skor = jenis === "terjual" ? terjual : `10 * ${terjual} + 3 * ${suka}`;

        const qb = this.menusRepo.createQueryBuilder("m").where(where);
        const total = await qb.getCount();
        const data = await qb
            .addSelect(skor, "skor")
            .setParameter("sejak", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
            .orderBy("skor", lq.order)
            .addOrderBy("m.id", "ASC")
            .offset((lq.page - 1) * lq.limit)
            .limit(lq.limit)
            .getMany();

        const dataDenganSuka = await this.sisipkanJumlahSuka(data);

        return { data: dataDenganSuka, total, page: lq.page, limit: lq.limit };
    }

    async buatMenus(data: MenusBody, gambar?: Buffer) {
        const imageUrl = gambar ? await simpanGambarMenu(gambar) : null;
        try {
            return await this.menusRepo.save(this.menusRepo.create({
                name: data.name,
                description: data.description,
                price: data.price,
                isAvailable: data.isAvailable,
                categoryId: data.categoryId,
                imageUrl,
            }));
        } catch (err) {
            await hapusGambarMenu(imageUrl);
            throw err;
        }
    }

    async updateMenus(id: string, data: MenusBody, gambar?: Buffer) {
        const lama = await this.getMenusById(id);
        const gambarLama = lama.imageUrl;
        const gambarBaru = gambar ? await simpanGambarMenu(gambar) : undefined;

        this.menusRepo.merge(lama, hanyaYangDiisi({ ...data, imageUrl: gambarBaru }));
        try {
            const hasil = await this.menusRepo.save(lama);
            if (gambarBaru) await hapusGambarMenu(gambarLama);
            return hasil;
        } catch (err) {
            await hapusGambarMenu(gambarBaru);
            throw err;
        }
    }

    async hapusMenus(id: string) {
        const menu = await this.getMenusById(id);
        await this.menusRepo.delete(id);
        await hapusGambarMenu(menu.imageUrl);
    }
}
