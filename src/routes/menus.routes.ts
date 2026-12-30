import { Router } from "express";
import { MenusController } from "../controllers";
import { ValidationMiddleware, AuthMiddleware } from "../middlewares";
import { MenusDto, ListMenusQueryDto } from "../dto/menus.dto";
import { UuidParamDto } from "../dto/common.dto";

const router = Router();
const { validasi } = ValidationMiddleware;
const { authGuard } = AuthMiddleware;
const id = validasi(UuidParamDto, "params");

router.get("/", validasi(ListMenusQueryDto, "query"), MenusController.getSemuaMenus);
router.get("/:id", id, MenusController.getMenusById);

router.post("/", authGuard, validasi(MenusDto), MenusController.buatMenus);
router.put("/:id", authGuard, id, validasi(MenusDto), MenusController.updateMenus);
router.delete("/:id", authGuard, id, MenusController.hapusMenus);

export default router;
