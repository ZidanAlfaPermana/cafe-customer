import { Router } from "express";
import { CategoriesController } from "../controllers";
import { ValidationMiddleware, AuthMiddleware } from "../middlewares";
import { CategoriesDto, ListCategoriesQueryDto } from "../dto/categories.dto";
import { UuidParamDto } from "../dto/common.dto";

const router = Router();
const { validasi } = ValidationMiddleware;
const { authGuard } = AuthMiddleware;
const id = validasi(UuidParamDto, "params");

router.get("/", validasi(ListCategoriesQueryDto, "query"), CategoriesController.getSemuaCategories);
router.get("/:id", id, CategoriesController.getCategoriesById);

router.post("/", authGuard, validasi(CategoriesDto), CategoriesController.buatCategories);
router.put("/:id", authGuard, id, validasi(CategoriesDto), CategoriesController.updateCategories);
router.delete("/:id", authGuard, id, CategoriesController.hapusCategories);

export default router;
