import { Router } from "express";
import userRoutes from "./user.routes";
import authRoutes from "./auth.routes";
import TablesRoutes from "./tables.routes";

const router = Router();

router.use("/tables", TablesRoutes);
router.use("/user", userRoutes);
router.use(authRoutes)

export default router;