import { FindOptionsOrder, FindOptionsWhere, ILike, Repository } from "typeorm";
import { Tables } from "../entities";
import { SORT_TABLES } from "../dto/tables.dto";
import { NotFoundError } from "../utils/AppError";
import { escapeLike, ListQuery } from "../utils/pagination";
import { hanyaYangDiisi } from "./user.service";

export interface TablesBody {
    name: string;
    qr_token: string;
    is_active?: boolean;
}

export class TablesService {
    constructor(private readonly tablesRepo: Repository<Tables>) {}

    async getSemuaTables(lq: ListQuery, filter: { isActive?: boolean } = {}) {
        const dasar: FindOptionsWhere<Tables> = hanyaYangDiisi({
            is_active: filter.isActive,
        }) as FindOptionsWhere<Tables>;
        const where = lq.q
            ? { ...dasar, name: ILike(`%${escapeLike(lq.q)}%`) }
            : dasar;

        const sortBy = SORT_TABLES.find(k => k === lq.sortBy) ?? "updated_at";
        const order = { [sortBy]: lq.order, id: "ASC" } as FindOptionsOrder<Tables>;

        const [data, total] = await this.tablesRepo.findAndCount({
            where,
            order,
            skip: (lq.page - 1) * lq.limit,
            take: lq.limit,
        });

        return { data, total, page: lq.page, limit: lq.limit };
    }

    async getTablesById(id: string) {
        const tables = await this.tablesRepo.findOneBy({ id });
        if (!tables) throw new NotFoundError("Tables");
        return tables;
    }

    buatTables(data: TablesBody) {
        return this.tablesRepo.save(this.tablesRepo.create({
            name: data.name,
            qr_token: data.qr_token,
            is_active: data.is_active ?? false,
        }));
    }

    async updateTables(id: string, data: TablesBody) {
        const tables = await this.getTablesById(id);

        return this.tablesRepo.save({
            ...tables,
            name: data.name,
            qr_token: data.qr_token,
            is_active: data.is_active ?? tables.is_active,
        });
    }

    async hapusTables(id: string) {
        const result = await this.tablesRepo.delete(id);
        if (!result.affected) throw new NotFoundError(`Tables dengan id ${id}`);
    }
}