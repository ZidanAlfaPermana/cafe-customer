import { Router } from "express";
import mentorRoutes from "./tables.routes";

const router = Router();

router.use("/tables", mentorRoutes);

export default router;