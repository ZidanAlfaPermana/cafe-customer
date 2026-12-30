import { Request, Response } from "express";
import { tablesService } from "../services";
import { asyncHandler } from "../utils/asyncHandler";
import { response } from "../utils";
import {AppError} from "../utils";
import {ambilDto} from "../middlewares/validasi.middleware";
import {UuidParamDto} from "../dto/common.dto";

export const getSemuaTables = asyncHandler(async (req: Request, res: Response) => {
    const data = await tablesService.getSemuaTables();
    response.suksesDenganTotal(res, data);
});

export const getTablesById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    const tables = await tablesService.getTablesById(id);

    if (!tables) {
        throw new AppError.NotFoundError(`Tables dengan id ${id} tidak ditemukan`);
    }

    response.sukses(res, tables);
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