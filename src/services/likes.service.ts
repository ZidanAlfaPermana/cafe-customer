import { MoreThan, Repository } from "typeorm";
import { MenuLikes, Menus, Tables } from "../entities";
import { AppError, ForbiddenError, NotFoundError } from "../utils/AppError";
import { ErrorCode } from "../utils/errorCodes";

export const MAKS_SUKA_PER_MEJA_PER_HARI = 20;

export class LikesService {
    constructor(
        private readonly likesRepo: Repository<MenuLikes>,
        private readonly menusRepo: Repository<Menus>,
        private readonly tablesRepo: Repository<Tables>,
    ) {}

    async cariMejaDariQr(qrToken: string) {
        const meja = await this.tablesRepo.findOneBy({ qr_token: qrToken, is_active: true });
        if (!meja) throw new ForbiddenError("QR meja tidak valid");
        return meja;
    }

    async suka(menuId: string, sessionId: string, tableId: string) {
        await this.pastikanBoleh(menuId, tableId);
        const sudah = await this.likesRepo.existsBy({ menuId, sessionId });
        if (!sudah) {
            const sejak = new Date(Date.now() - 24 * 60 * 60 * 1000);
            const dariMeja = await this.likesRepo.countBy({ menuId, tableId, createdAt: MoreThan(sejak) });
            if (dariMeja >= MAKS_SUKA_PER_MEJA_PER_HARI) {
                throw new AppError("Terlalu banyak suka dari meja ini", 429, ErrorCode.RATE_LIMITED);
            }
            await this.likesRepo.createQueryBuilder().insert()
                .values({ menuId, sessionId, tableId }).orIgnore().execute();
        }
        return this.ringkasan(menuId, true);
    }

    async batalSuka(menuId: string, sessionId: string, tableId: string) {
        await this.pastikanBoleh(menuId, tableId);
        await this.likesRepo.delete({ menuId, sessionId });
        return this.ringkasan(menuId, false);
    }

    async getJumlahSukaByMenuId(menuId: string): Promise<number> {
        return this.likesRepo.count({
            where: { menuId },
        })
    }

    private async pastikanBoleh(menuId: string, tableId: string) {
        if (!await this.tablesRepo.existsBy({ id: tableId, is_active: true })) {
            throw new ForbiddenError("Meja tidak aktif");
        }
        if (!await this.menusRepo.existsBy({ id: menuId })) throw new NotFoundError("Menu");
    }

    private async ringkasan(menuId: string, disukai: boolean) {
        return { disukai, totalSuka: await this.likesRepo.countBy({ menuId }) };
    }
}
