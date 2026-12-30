import { asyncHandler } from "../utils/asyncHandler";
import { response } from "../utils";
import { buatMeta } from "../utils/pagination";
import { ambilDto } from "../middlewares/validasi.middleware";
import { UuidParamDto } from "../dto/common.dto";
import { CategoriesDto, ListCategoriesQueryDto } from "../dto/categories.dto";
import { categoriesService } from "../services";

export const getSemuaCategories = asyncHandler(async (req, res) => {
    const query = ambilDto<ListCategoriesQueryDto>(req, "query");
    const { data, total } = await categoriesService.getSemuaCategories(query, {
        isActive: query.isActive === undefined ? undefined : query.isActive === "true",
    });
    response.suksesDenganMeta(res, data, buatMeta(query.page, query.limit, total));
});

export const getCategoriesById = asyncHandler(async (req, res) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    response.sukses(res, await categoriesService.getCategoriesById(id));
});

export const buatCategories = asyncHandler(async (req, res) => {
    response.dibuat(res, await categoriesService.buatCategories(ambilDto<CategoriesDto>(req)));
});

export const updateCategories = asyncHandler(async (req, res) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    response.diubah(res, await categoriesService.updateCategories(id, ambilDto<CategoriesDto>(req)));
});

export const hapusCategories = asyncHandler(async (req, res) => {
    const { id } = ambilDto<UuidParamDto>(req, "params");
    await categoriesService.hapusCategories(id);
    res.status(204).send();
});
