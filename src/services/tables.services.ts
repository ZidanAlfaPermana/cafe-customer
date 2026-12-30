import { Repository } from "typeorm";
import { NotFoundError } from "../utils/AppError";
import { Tables } from "../entities";

export interface TablesBody {
    name: string;
    qr_token: string;
    is_active?: boolean;
}

export class TablesService {
    constructor(private readonly tablesRepo: Repository<Tables>) {}

    getSemuaTables() {
        return this.tablesRepo.find();
    }

    async getTablesById(id: string) {
        const tables = await this.tablesRepo.findOneBy({ id });
        if (!tables) throw new NotFoundError("Tables");
        return tables;
    }

    buatTables(data: TablesBody) {
        return this.tablesRepo.save({

            name: data.name,
            qr_token: data.qr_token,
            is_active: data.is_active ?? false,
        });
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