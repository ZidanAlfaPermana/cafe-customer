import { Router } from "express";
import { TablesController } from "../controllers";
import { ValidationMiddleware, AuthMiddleware } from "../middlewares";
import {ListTablesQueryDto, TablesDto} from "../dto/tables.dto";
import {UuidParamDto} from "../dto/common.dto";

const router = Router();

router.get("/", ValidationMiddleware.validasi(ListTablesQueryDto, "query"), TablesController.getSemuaTables);
router.get("/:id", ValidationMiddleware.validasi(UuidParamDto, "params"), TablesController.getTablesById);
router.post("/", AuthMiddleware.authGuard, ValidationMiddleware.validasi(TablesDto), TablesController.buatTables);
router.put("/:id", AuthMiddleware.authGuard, ValidationMiddleware.validasi(UuidParamDto, "params"), ValidationMiddleware.validasi(TablesDto), TablesController.updateTables);
router.delete("/:id", AuthMiddleware.authGuard, ValidationMiddleware.validasi(UuidParamDto, "params"), TablesController.hapusTables);

router.get("/:id/qr", AuthMiddleware.authGuard, ValidationMiddleware.validasi(UuidParamDto, "params"), TablesController.getQrTables);

export default router;