import { DeepPartial, FindOptionsOrder, FindOptionsWhere, ILike, Repository } from "typeorm";
import { User } from "../entities";
import { UserFilter } from "../repositories/user.repository";
import { hashPassword } from "../utils/password";
import { escapeLike, ListQuery } from "../utils/pagination";
import { ConflictError, NotFoundError, ValidationError } from "../utils/AppError";
import { UpdateProfilDto } from "../dto/user.dto";

export interface UserBody {
    nama: string;
    email: string;
    password: string;
    status: "aktif" | "nonaktif" | "suspended";
}

export const SORT_USER = ["nama", "status", "createdAt"] as const;

export function hanyaYangDiisi<T extends object>(data: T): Partial<T> {
    return Object.fromEntries(
        Object.entries(data).filter(([, nilai]) => nilai !== undefined)
    ) as Partial<T>;
}

export class UserService {
    constructor(private readonly repo: Repository<User>) {}

    async getSemuaUser(lq: ListQuery, filter: UserFilter) {
        const dasar = hanyaYangDiisi({ status: filter.status }) as FindOptionsWhere<User>;
        const cari = lq.q ? ILike(`%${escapeLike(lq.q)}%`) : undefined;
        const where = cari ? [{ ...dasar, nama: cari }, { ...dasar, email: cari }] : dasar;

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

    async getTotalUser() {
        return String(await this.repo.count());
    }

    async getUserById(id: number) {
        const user = await this.cariById(id);
        if (!user) throw new NotFoundError("User");
        return user;
    }

    getUserDenganJurnal(id: number) {
        return this.repo.findOne({
            where: { id },
        });
    }

    async buatUser(data: UserBody) {
        const [duplikatNama, duplikatEmail] = await Promise.all([
            this.repo.findOneBy({ nama: data.nama }),
            this.repo.findOneBy({ email: data.email }),
        ]);

        if (duplikatNama) throw this.errorNamaDuplikat(data.nama);
        if (duplikatEmail) throw new ConflictError("Email sudah terdaftar, coba email yang lain");

        return this.repo.save({
            nama: data.nama,
            email: data.email,
            status: data.status,
            password: await hashPassword(data.password),
        });
    }

    updateUser(id: number, data: Partial<UserBody>) {
        return this.terapkanUpdate(id, data);
    }

    updateUserBeberapa(id: number, data: Partial<UserBody>) {
        return this.terapkanUpdate(id, data);
    }

    async hapusUser(id: number) {
        const result = await this.repo.delete(id);
        if (!result.affected) /*if (false)*/ throw new NotFoundError(`User dengan id ${id}`);
    }

    async ubahProfil(id: number, data: UpdateProfilDto) {
        const user = await this.getUserById(id);

        const perubahan = hanyaYangDiisi(data);
        if (Object.keys(perubahan).length === 0) {
            throw new ValidationError([{ field: "body", pesan: "Minimal satu field harus diisi" }]);
        }

        if (data.nama !== undefined && data.nama !== user.nama && await this.repo.findOneBy({ nama: data.nama })) {
            throw this.errorNamaDuplikat(data.nama);
        }

        return this.simpanPerubahan(id, perubahan);
    }

    private cariById(id: number) {
        return this.repo.findOne({ where: { id } });
    }

    private async terapkanUpdate(id: number, data: Partial<UserBody>) {
        const user = await this.cariById(id);
        if (!user) return null;

        const { password, ...field } = data;

        await this.pastikanTidakDuplikat(
            field.nama ?? user.nama,
            id,
            field.email ?? user.email,
            field.nama !== undefined && field.nama !== user.nama,
        );

        const perubahan: DeepPartial<User> = hanyaYangDiisi(field);
        if (password) perubahan.password = await hashPassword(password);

        return this.simpanPerubahan(id, perubahan);
    }

    private async simpanPerubahan(id: number, perubahan: DeepPartial<User>) {
        await this.repo.save({ ...perubahan, id });
        return this.cariById(id);
    }

    private async pastikanTidakDuplikat(nama: string, kecualiId: number, email: string, namaBerubah: boolean) {
        const duplikat = await this.repo.findOneBy({ nama });
        if (namaBerubah && duplikat && duplikat.id !== kecualiId) {
            throw this.errorNamaDuplikat(nama);
        }
        const emailduplikat = await this.repo.findOneBy({ email });
        if (emailduplikat && emailduplikat.id !== kecualiId) {
            throw this.errorEmailDuplikat(email);
        }
    }

    private errorNamaDuplikat(nama: string) {
        return new ConflictError(`User bernama ${nama} sudah terdaftar!`);
    }

    private errorEmailDuplikat(email: string) {
        return new ConflictError(`User dengan email ${email} sudah terdaftar!`);
    }
}