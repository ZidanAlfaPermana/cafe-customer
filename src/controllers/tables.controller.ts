import { Request, Response } from "express";
import { tablesService } from "../services";
import { asyncHandler } from "../utils/asyncHandler";
import { response } from "../utils";
import {AppError} from "../utils";
import {ambilDto} from "../middlewares/validasi.middleware";
import {UuidParamDto} from "../dto/common.dto";
import {serialisasi} from "../utils/serialisasi";
import {TablesResponseDto} from "../dto/response/tables.response";
import {buatMeta} from "../utils/pagination";
import {ListTablesQueryDto} from "../dto/tables.dto";

export const getSemuaTables = asyncHandler(async (req, res) => {
    const query = ambilDto<ListTablesQueryDto>(req, "query");

    const { data, total } = await tablesService.getSemuaTables(query, {
        isActive: query.isActive === undefined ? undefined : query.isActive === "true",
    });
    response.suksesDenganMeta(res, serialisasi(TablesResponseDto, data), buatMeta(query.page, query.limit, total));
});

export const getTablesById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    const tables = await tablesService.getTablesById(id);

    if (!tables) {
        throw new AppError.NotFoundError(`Tables dengan id ${id} tidak ditemukan`);
    }

    response.sukses(res, serialisasi(TablesResponseDto, tables));
});

export const buatTables = asyncHandler(async (req: Request, res: Response) => {
    const tablesBaru = await tablesService.buatTables(req.body);
    response.dibuat(res, tablesBaru);
});

export const updateTables = asyncHandler(async (req: Request, res: Response) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    const tablesUpdated = await tablesService.updateTables(id, req.body);

    if (!tablesUpdated) {
        throw new AppError.NotFoundError(`Tables dengan id ${id} tidak ditemukan`);
    }

    response.diubah(res, tablesUpdated, `Tables dengan id ${id} berhasil di edit`);
});

export const hapusTables = asyncHandler(async (req: Request, res: Response) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    const deleted = await tablesService.hapusTables(id);

    response.sukses(res, [], "Data berhasil dihapus", 204);
});
export const getQrTables = asyncHandler(async (req: Request, res: Response) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    const meja = await tablesService.getTablesById(id);
    response.sukses(res, { id: meja.id, name: meja.name, qrToken: meja.qr_token });
});
