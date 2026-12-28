import { Repository } from "typeorm";
import {NotFoundError} from "../utils/AppError";
import {Tables} from "../entities";

export interface TablesBody {
    nama: string;
    email: string;
    keahlian?: string | string[];
}

export class TablesService {
    constructor(private readonly mentorRepo: Repository<Tables>) {}

    getSemuaTables() {
        return this.mentorRepo.find();
    }

    async getTablesById(id: number) {
        const mentor = await this.mentorRepo.findOneBy({ id });
        if (!mentor) throw new NotFoundError("Tables");
        return mentor;
    }

    buatTables(data: TablesBody) {
        /*return this.mentorRepo.save({
            nama: data.nama,
            email: data.email,
            keahlian: this.keArray(data.keahlian) ?? [],
        });*/
    }

    async updateTables(id: number, data: TablesBody) {
        const mentor = await this.getTablesById(id);

        return this.mentorRepo.save({
            ...mentor,
            nama: data.nama,
            email: data.email,
            keahlian: this.keArray(data.keahlian) /*?? mentor.keahlian,*/
        });
    }

    async hapusTables(id: number) {
        const result = await this.mentorRepo.delete(id);
        if (!result.affected) throw new NotFoundError(`Tables dengan id ${id} tidak ditemukan`);
    }

    private keArray(keahlian?: string | string[]) {
        if (keahlian === undefined) return undefined;
        if (Array.isArray(keahlian)) return keahlian;
        return keahlian ? [keahlian] : [];
    }
}