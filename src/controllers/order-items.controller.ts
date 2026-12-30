import { asyncHandler } from "../utils/asyncHandler";
import { response } from "../utils";
import { buatMeta } from "../utils/pagination";
import { ambilDto } from "../middlewares/validasi.middleware";
import { UuidParamDto } from "../dto/common.dto";
import { ListOrderItemsQueryDto } from "../dto/order-items.dto";
import { orderItemsService } from "../services";

export const getSemuaOrderItems = asyncHandler(async (req, res) => {
    const query = ambilDto<ListOrderItemsQueryDto>(req, "query");
    const { data, total } = await orderItemsService.getSemuaOrderItems(query, { orderId: query.orderId });
    response.suksesDenganMeta(res, data, buatMeta(query.page, query.limit, total));
});

export const getOrderItemsById = asyncHandler(async (req, res) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    response.sukses(res, await orderItemsService.getOrderItemsById(id));
});
