import {FindOptionsOrder, FindOptionsWhere, Repository} from "typeorm";
import { NotFoundError } from "../utils/AppError";
import {Tables, User} from "../entities";
import {hanyaYangDiisi, SORT_USER} from "./user.service";

export interface TablesBody {
    name: string;
    qr_token: string;
    is_active?: boolean;
}

export class TablesService {
    constructor(private readonly tablesRepo: Repository<Tables>) {}

    getSemuaTables() {
        const where: FindOptionsWhere<Tables> = hanyaYangDiisi({
            status: filter.status,
        }) as FindOptionsWhere<User>;

        const sortBy = SORT_USER.find(k => k === lq.sortBy) ?? "createdAt";
        const order = { [sortBy]: lq.order ?? "ASC" } as FindOptionsOrder<User>;

        const [data, total] = await this.repo.findAndCount({
            where,
            order,
            skip: (lq.page - 1) * lq.limit, /*skip: lq.page * lq.limit,*/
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
        if (!result.affected) throw new NotFoundError(`Tables dengan id ${id} tidak ditemukan`);
    }
}