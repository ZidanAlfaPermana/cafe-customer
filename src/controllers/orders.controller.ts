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
import { Orders } from "../entities";

// Hanya id dan nama meja yang dikirim: qr_token tidak boleh bocor lewat response order
function tampilkanOrder({ sessionId, idempotencyKey, table, ...order }: Orders) {
    return { ...order, table: table && { id: table.id, name: table.name } };
}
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
    response.suksesDenganMeta(res, data.map(tampilkanOrder), buatMeta(query.page, query.limit, total));
});

export const getOrdersById = asyncHandler(async (req, res) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    response.sukses(res, tampilkanOrder(await ordersService.getOrdersById(id)));
});

export const buatOrders = asyncHandler(async (req, res) => {
    const data = ambilDto<OrdersDto>(req);
    const order = await ordersService.buatOrders(data, ambilSesiTamu(req, res));
    response.dibuat(res, tampilkanOrder(order));
});

export const updateStatusOrders = asyncHandler(async (req, res) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    const { status } = ambilDto<StatusOrdersDto>(req);
    response.diubah(res, tampilkanOrder(await ordersService.updateStatusOrders(id, status)));
});

export const hapusOrders = asyncHandler(async (req, res) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    await ordersService.hapusOrders(id);
    res.status(204).send();
});
