import { FindOptionsOrder, FindOptionsWhere, ILike, Repository } from "typeorm";
import { Menus } from "../entities";
import { SORT_MENUS } from "../dto/menus.dto";
import { NotFoundError } from "../utils/AppError";
import { escapeLike, ListQuery } from "../utils/pagination";
import { hanyaYangDiisi } from "./user.service";

export interface MenusBody {
    name: string;
    price: number;
    isAvailable?: boolean;
    categoryId?: string | null;
}

export class MenusService {
    constructor(private readonly menusRepo: Repository<Menus>) {}

    async getSemuaMenus(lq: ListQuery, filter: { isAvailable?: boolean; categoryId?: string } = {}) {
        const dasar: FindOptionsWhere<Menus> = hanyaYangDiisi({
            isAvailable: filter.isAvailable,
            categoryId: filter.categoryId,
        }) as FindOptionsWhere<Menus>;
        const where = lq.q
            ? { ...dasar, name: ILike(`%${escapeLike(lq.q)}%`) }
            : dasar;

        const sortBy = SORT_MENUS.find(k => k === lq.sortBy) ?? "createdAt";
        const order = { [sortBy]: lq.order, id: "ASC" } as FindOptionsOrder<Menus>;

        const [data, total] = await this.menusRepo.findAndCount({
            where,
            order,
            skip: (lq.page - 1) * lq.limit,
            take: lq.limit,
        });

        return { data, total, page: lq.page, limit: lq.limit };
    }

    async getMenusById(id: string) {
        const data = await this.menusRepo.findOne({ where: { id } });
        if (!data) throw new NotFoundError("Menus");
        return data;
    }

    buatMenus(data: MenusBody) {
        return this.menusRepo.save(this.menusRepo.create({
            name: data.name,
            price: data.price,
            isAvailable: data.isAvailable,
            categoryId: data.categoryId,
        }));
    }

    async updateMenus(id: string, data: MenusBody) {
        const lama = await this.getMenusById(id);
        this.menusRepo.merge(lama, hanyaYangDiisi(data));
        return this.menusRepo.save(lama);
    }

    async hapusMenus(id: string) {
        const result = await this.menusRepo.delete(id);
        if (!result.affected) throw new NotFoundError("Menus");
    }
}
