import { Router } from "express";
import userRoutes from "./user.routes";
import authRoutes from "./auth.routes";
import TablesRoutes from "./tables.routes";
import categoriesRoutes from "./categories.routes";
import menusRoutes from "./menus.routes";
import ordersRoutes from "./orders.routes";
import orderItemsRoutes from "./order-items.routes";

import guestRoutes from "./guest.routes";

const router = Router();

router.use("/guest", guestRoutes);
router.use("/tables", TablesRoutes);
router.use("/user", userRoutes);
router.use("/categories", categoriesRoutes);
router.use("/menus", menusRoutes);
router.use("/orders", ordersRoutes);
router.use("/order-items", orderItemsRoutes);
router.use(authRoutes)

export default router;