import { FindOptionsOrder, FindOptionsWhere, ILike, Repository } from "typeorm";
import { Categories } from "../entities";
import { SORT_CATEGORIES } from "../dto/categories.dto";
import { NotFoundError } from "../utils/AppError";
import { escapeLike, ListQuery } from "../utils/pagination";
import { hanyaYangDiisi } from "./user.service";

export interface CategoriesBody {
    name: string;
    sortOrder?: number;
    isActive?: boolean;
}

export class CategoriesService {
    constructor(private readonly categoriesRepo: Repository<Categories>) {}

    async getSemuaCategories(lq: ListQuery, filter: { isActive?: boolean } = {}) {
        const dasar: FindOptionsWhere<Categories> = hanyaYangDiisi({
            isActive: filter.isActive,
        }) as FindOptionsWhere<Categories>;
        const where = lq.q
            ? { ...dasar, name: ILike(`%${escapeLike(lq.q)}%`) }
            : dasar;

        const sortBy = SORT_CATEGORIES.find(k => k === lq.sortBy) ?? "sortOrder";
        const order = { [sortBy]: lq.order, id: "ASC" } as FindOptionsOrder<Categories>;

        const [data, total] = await this.categoriesRepo.findAndCount({
            where,
            order,
            skip: (lq.page - 1) * lq.limit,
            take: lq.limit,
        });

        return { data, total, page: lq.page, limit: lq.limit };
    }

    async getCategoriesById(id: string) {
        const data = await this.categoriesRepo.findOne({ where: { id } });
        if (!data) throw new NotFoundError("Categories");
        return data;
    }

    buatCategories(data: CategoriesBody) {
        return this.categoriesRepo.save(this.categoriesRepo.create({
            name: data.name,
            sortOrder: data.sortOrder,
            isActive: data.isActive,
        }));
    }

    async updateCategories(id: string, data: CategoriesBody) {
        const lama = await this.getCategoriesById(id);
        this.categoriesRepo.merge(lama, hanyaYangDiisi(data));
        return this.categoriesRepo.save(lama);
    }

    async hapusCategories(id: string) {
        const result = await this.categoriesRepo.delete(id);
        if (!result.affected) throw new NotFoundError("Categories");
    }
}
