import { Router } from "express";
import { OrderItemsController } from "../controllers";
import { ValidationMiddleware, AuthMiddleware } from "../middlewares";
import { ListOrderItemsQueryDto } from "../dto/order-items.dto";
import { UuidParamDto } from "../dto/common.dto";

const router = Router();
const { validasi } = ValidationMiddleware;
const { authGuard } = AuthMiddleware;
const id = validasi(UuidParamDto, "params");

router.get("/", authGuard, validasi(ListOrderItemsQueryDto, "query"), OrderItemsController.getSemuaOrderItems);
router.get("/:id", authGuard, id, OrderItemsController.getOrderItemsById);

export default router;
