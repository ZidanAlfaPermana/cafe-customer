import { asyncHandler } from "../utils/asyncHandler";
import { response } from "../utils";
import { buatMeta } from "../utils/pagination";
import { ambilDto } from "../middlewares/validasi.middleware";
import { UuidParamDto } from "../dto/common.dto";
import { MenusDto, ListMenusQueryDto } from "../dto/menus.dto";
import { menusService } from "../services";

export const getSemuaMenus = asyncHandler(async (req, res) => {
    const query = ambilDto<ListMenusQueryDto>(req, "query");
    const { data, total } = await menusService.getSemuaMenus(query, {
        isAvailable: query.isAvailable === undefined ? undefined : query.isAvailable === "true",
        categoryId: query.categoryId,
    });
    response.suksesDenganMeta(res, data, buatMeta(query.page, query.limit, total));
});

export const getMenusById = asyncHandler(async (req, res) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    response.sukses(res, await menusService.getMenusById(id));
});

export const buatMenus = asyncHandler(async (req, res) => {
    response.dibuat(res, await menusService.buatMenus(ambilDto<MenusDto>(req), req.file?.buffer));
});

export const updateMenus = asyncHandler(async (req, res) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    response.diubah(res, await menusService.updateMenus(id, ambilDto<MenusDto>(req), req.file?.buffer));
});

export const hapusMenus = asyncHandler(async (req, res) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    await menusService.hapusMenus(id);
    res.status(204).send();
});
