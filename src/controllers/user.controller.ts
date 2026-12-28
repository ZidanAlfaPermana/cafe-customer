import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { response, authUtils, AppError } from "../utils";
import {buatMeta} from "../utils/pagination";
import {suksesDenganMeta} from "../utils/response";
import {ambilDto} from "../middlewares/validasi.middleware";
import {IdParamDto} from "../dto/common.dto";
import {ListUserQueryDto} from "../dto/user.dto";
import {UserResponseDto} from "../dto/response/user.response";
import {serialisasi} from "../utils/serialisasi";
import {userService} from "../services";

interface UserBody {
    nama: string;
    email: string;
    password: string;
    status: "aktif" | "nonaktif" | "suspended";
}

export const getSemuaUser = asyncHandler(async (req, res) => {
    const query = ambilDto<ListUserQueryDto>(req, "query");

    const { data, total } = await userService.getSemuaUser(query, {
        sekolah: query.sekolah,
        fase: query.fase,
    });

    suksesDenganMeta(res, serialisasi(UserResponseDto, data), buatMeta(query.page, query.limit, total));
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = ambilDto<IdParamDto>(req, "params");

    if (!authUtils.isUserSame(req.user!.id, id)) {
        throw new AppError.ForbiddenError("Anda tidak memiliki akses untuk mengubah data ini");
    }

    const user = await userService.getUserById(id);

    if (!user) {
        throw new AppError.NotFoundError(`User dengan id ${id} tidak ditemukan`);
    }

    response.sukses(res, serialisasi(UserResponseDto, user));
});

export const buatUser = asyncHandler(async (req: Request<{}, {}, UserBody>, res: Response) => {
    const userBaru = await userService.buatUser(req.body);
    res
        .status(201)
        .location(`/api/v1/user/${userBaru.id}`)
        .json({ sukses: true, pesan: "User berhasil dibuat", data: serialisasi(UserResponseDto, userBaru) });
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
    const { id } = ambilDto<IdParamDto>(req, "params");

    if (!authUtils.isUserSame(req.user!.id, id)) {
        throw new AppError.ForbiddenError("Anda tidak memiliki akses untuk mengubah data ini");
    }

    const userUpdated = await userService.updateUser(id, req.body as UserBody);

    if (!userUpdated) {
        throw new AppError.NotFoundError(`User dengan id ${id} tidak ditemukan`);
    }

    response.diubah(res, serialisasi(UserResponseDto, userUpdated), `User dengan id ${id} berhasil di edit`);
});

export const updateProfileSaya = asyncHandler(async (req: Request, res: Response) => {
    const id = Number(req.user!.id);

    if (!authUtils.isUserSame(req.user!.id, id)) {
        throw new AppError.ForbiddenError("Anda tidak memiliki akses untuk mengubah data ini");
    }

    const userUpdated = await userService.updateUserBeberapa(id, req.body as UserBody);

    if (!userUpdated) {
        throw new AppError.NotFoundError(`User dengan id ${id} tidak ditemukan`);
    }

    response.diubah(res, serialisasi(UserResponseDto, userUpdated), `User dengan id ${id} berhasil di edit`);
});

export const hapusUser = asyncHandler(async (req: Request, res: Response) => {
    const { id } = ambilDto<IdParamDto>(req, "params");

    await userService.hapusUser(id);

    res.status(204).send();
});

export const getProfilSaya = asyncHandler(async (req, res) => {

    const userId = req.user!.id;

    const user = await userService.getUserById(userId);
    response.sukses(res, serialisasi(UserResponseDto, user));
});

export const updateProfileUser = asyncHandler(async (req, res) => {

    const userId = req.params!.id;

    const user = await userService.ubahProfil(Number(userId), req.body as UserBody);
    response.sukses(res, serialisasi(UserResponseDto, user));
});