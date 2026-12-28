import { Router } from "express";
import { TablesController } from "../controllers";
import { ValidationMiddleware, AuthMiddleware } from "../middlewares";
import {TablesDto} from "../dto/tables.dto";
import {IdParamDto} from "../dto/common.dto";

const router = Router();

router.get("/", TablesController.getSemuaTables);
router.get("/:id", ValidationMiddleware.validasi(IdParamDto, "params"), TablesController.getTablesById);
router.post("/", AuthMiddleware.authGuard, ValidationMiddleware.validasi(TablesDto), TablesController.buatTables);
router.put("/:id", AuthMiddleware.authGuard, ValidationMiddleware.validasi(IdParamDto, "params"), ValidationMiddleware.validasi(TablesDto), TablesController.updateTables);
router.delete("/:id", AuthMiddleware.authGuard, ValidationMiddleware.validasi(IdParamDto, "params"), TablesController.hapusTables);

export default router;