import { AppDataSource } from "../config/database.config";
import { User as UserEntity } from "../entities";
import {FindOptionsOrder, FindOptionsWhere, ILike} from "typeorm";
import {escapeLike, ListQuery} from "../utils/pagination";

export interface UserFilter {
    status?: string;
    sekolah?: string;
    fase?: number;
    role?: string
}

export class UserRepository {
    private repo = AppDataSource.getRepository(UserEntity);

    async findWithFilters(where: FindOptionsWhere<UserEntity>, limit: number) {
        return this.repo.find({ where, take: limit });
    }

    async count() {
        return this.repo.count();
    }

    async findById(id: number) {
        return this.repo.findOneBy({ id });
    }

    async findByEmail(email: string) {
        return this.repo.findOneBy({ email });
    }

    async findByNamaAndSekolah(nama: string) {
        return this.repo.findOneBy({ nama });
    }

    async getUserDenganJurnal(id: number) {
        return this.repo.findOne({
            where: { id },
        });
    }

    async save(data: Partial<UserEntity>) {
        return this.repo.save(data);
    }

    async ubahSebagian(id: number, body: Record<string, unknown>) {
        const user = await this.repo.findOneBy({ id });
        if (!user) return null;

        const { nama, sekolah, telepon } = body;
        const perubahan = Object.fromEntries(
            Object.entries({ nama, sekolah, telepon }).filter(([, nilai]) => nilai !== undefined)
        );

        this.repo.merge(user, perubahan);
        return this.repo.save(user);
    }

    async ubahOlehMentor(id: number, perubahan: Partial<UserEntity>) {
        const user = await this.repo.findOneBy({ id });
        if (!user) return null;

        this.repo.merge(user, perubahan);
        return this.repo.save(user);
    }

    async delete(id: number) {
        return this.repo.delete(id);
    }

    async findPaginated(lq: ListQuery, filter: UserFilter) {
        const dasar: FindOptionsWhere<UserEntity> = {};

        const where: FindOptionsWhere<UserEntity> | FindOptionsWhere<UserEntity>[] = lq.q
            ? [
                { ...dasar, nama: ILike(`%${escapeLike(lq.q)}%`) },
                { ...dasar, email: ILike(`%${escapeLike(lq.q)}%`) },
            ]
            : dasar;

        const [data, total] = await this.repo.findAndCount({
            where,
            order: { [lq.sortBy]: lq.order } as FindOptionsOrder<UserEntity>,
            skip: (lq.page - 1) * lq.limit,
            take: lq.limit,
        });

        return { data, total };
    }

    async cariDenganPassword(email: string) {
        return this.repo
            .createQueryBuilder("p")
            .addSelect("p.password")
            .where("p.email = :email", { email })
            .getOne();
    }
}