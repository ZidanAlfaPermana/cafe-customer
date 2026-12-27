import { Router } from "express";
import mentorRoutes from "./mentor.routes";

const router = Router();

router.use("/tables", mentorRoutes);

export default router;