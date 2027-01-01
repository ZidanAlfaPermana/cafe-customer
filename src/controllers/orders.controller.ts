import { asyncHandler } from "../utils/asyncHandler";
import { response } from "../utils";
import { buatMeta } from "../utils/pagination";
import { ambilDto } from "../middlewares/validasi.middleware";
import { UuidParamDto } from "../dto/common.dto";
import { ListOrdersQueryDto, OrdersDto, StatusOrdersDto } from "../dto/orders.dto";
import { ordersService } from "../services";
import { ambilSesiTamu } from "../utils/sesiTamu";
import { Orders } from "../entities";

function tampilkanOrder({ sessionId, idempotencyKey, table, ...order }: Orders) {
    return { ...order, table: table && { id: table.id, name: table.name } };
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
    const order = req.user
        ? await ordersService.getOrdersById(id)
        : await ordersService.getOrdersUntukPelanggan(id, req.cookies?.guest_session);
    response.sukses(res, tampilkanOrder(order));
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
