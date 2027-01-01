import { Router } from "express";
import { MenusController, LikesController } from "../controllers";
import { ValidationMiddleware, AuthMiddleware } from "../middlewares";
import { MenusDto, ListMenusQueryDto } from "../dto/menus.dto";
import { UuidParamDto } from "../dto/common.dto";
import { sukaLimiter } from "../middlewares/rateLimit.middleware";
import { uploadGambar } from "../middlewares/upload.middleware";

const router = Router();
const { validasi } = ValidationMiddleware;
const { authGuard } = AuthMiddleware;
const id = validasi(UuidParamDto, "params");

router.get("/", validasi(ListMenusQueryDto, "query"), MenusController.getSemuaMenus);
router.get("/:id", id, MenusController.getMenusById);

router.post("/:id/like", sukaLimiter, id, LikesController.sukaMenu);
router.delete("/:id/like", sukaLimiter, id, LikesController.batalSukaMenu);

router.post("/", authGuard, uploadGambar, validasi(MenusDto), MenusController.buatMenus);
router.put("/:id", authGuard, id, uploadGambar, validasi(MenusDto), MenusController.updateMenus);
router.delete("/:id", authGuard, id, MenusController.hapusMenus);

export default router;
