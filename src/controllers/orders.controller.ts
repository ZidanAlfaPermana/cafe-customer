import { Request, Response } from "express";
import { randomUUID } from "crypto";
import { isUUID } from "class-validator";
import { asyncHandler } from "../utils/asyncHandler";
import { response } from "../utils";
import { buatMeta } from "../utils/pagination";
import { ambilDto } from "../middlewares/validasi.middleware";
import { UuidParamDto } from "../dto/common.dto";
import { ListOrdersQueryDto, OrdersDto, StatusOrdersDto } from "../dto/orders.dto";
import { ordersService } from "../services";
import { config } from "../config/env.config";
function ambilSesiTamu(req: Request, res: Response): string {
    const lama: unknown = req.cookies?.guest_session;
    if (typeof lama === "string" && isUUID(lama)) return lama;

    const baru = randomUUID();
    res.cookie("guest_session", baru, {
        httpOnly: true,
        secure: config.cookie.secure,
        sameSite: "strict",
        path: "/api/v1",
        maxAge: 24 * 60 * 60 * 1000,
    });
    return baru;
}

export const getSemuaOrders = asyncHandler(async (req, res) => {
    const query = ambilDto<ListOrdersQueryDto>(req, "query");
    const { data, total } = await ordersService.getSemuaOrders(query, {
        status: query.status,
        tableId: query.tableId,
    });
    response.suksesDenganMeta(res, data, buatMeta(query.page, query.limit, total));
});

export const getOrdersById = asyncHandler(async (req, res) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    const { sessionId, idempotencyKey, ...order } = await ordersService.getOrdersById(id);
    response.sukses(res, order);
});

export const buatOrders = asyncHandler(async (req, res) => {
    const data = ambilDto<OrdersDto>(req);
    const order = await ordersService.buatOrders(data, ambilSesiTamu(req, res));
    response.dibuat(res, order);
});

export const updateStatusOrders = asyncHandler(async (req, res) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    const { status } = ambilDto<StatusOrdersDto>(req);
    response.diubah(res, await ordersService.updateStatusOrders(id, status));
});

export const hapusOrders = asyncHandler(async (req, res) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    await ordersService.hapusOrders(id);
    res.status(204).send();
});
