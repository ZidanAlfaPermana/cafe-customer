import { Request } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { response } from "../utils";
import { ForbiddenError } from "../utils/AppError";
import { ambilDto } from "../middlewares/validasi.middleware";
import { UuidParamDto } from "../dto/common.dto";
import { GuestSessionDto } from "../dto/guest.dto";
import { bacaTiketTamu, beriTiketTamu } from "../utils/sesiTamu";
import { likesService } from "../services";

function wajibTiket(req: Request) {
    const tiket = bacaTiketTamu(req);
    if (!tiket) throw new ForbiddenError("Scan QR meja terlebih dahulu");
    return tiket;
}

export const mulaiSesiTamu = asyncHandler(async (req, res) => {
    const meja = await likesService.cariMejaDariQr(ambilDto<GuestSessionDto>(req).qrToken);
    beriTiketTamu(req, res, meja.id);
    response.sukses(res, { tableId: meja.id, name: meja.name });
});

export const sukaMenu = asyncHandler(async (req, res) => {
    const { sid, tableId } = wajibTiket(req);
    const { id } = ambilDto<UuidParamDto>(req, "params");
    response.sukses(res, await likesService.suka(id, sid, tableId));
});

export const batalSukaMenu = asyncHandler(async (req, res) => {
    const { sid, tableId } = wajibTiket(req);
    const { id } = ambilDto<UuidParamDto>(req, "params");
    response.sukses(res, await likesService.batalSuka(id, sid, tableId));
});
