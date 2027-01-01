import { Router } from "express";
import { OrdersController } from "../controllers";
import { ValidationMiddleware, AuthMiddleware } from "../middlewares";
import { ListOrdersQueryDto, OrdersDto, StatusOrdersDto } from "../dto/orders.dto";
import { UuidParamDto } from "../dto/common.dto";
import { authOpsional } from "../middlewares/auth-opsional.middleware";

const router = Router();
const { validasi } = ValidationMiddleware;
const { authGuard } = AuthMiddleware;
const id = validasi(UuidParamDto, "params");

router.post("/", validasi(OrdersDto), OrdersController.buatOrders);
router.get("/:id", authOpsional, id, OrdersController.getOrdersById);

router.get("/", authGuard, validasi(ListOrdersQueryDto, "query"), OrdersController.getSemuaOrders);
router.patch("/:id/status", authGuard, id, validasi(StatusOrdersDto), OrdersController.updateStatusOrders);
router.delete("/:id", authGuard, id, OrdersController.hapusOrders);

export default router;
