import { Router } from "express";
import { LikesController } from "../controllers";
import { validasi } from "../middlewares/validasi.middleware";
import { sesiTamuLimiter } from "../middlewares/rateLimit.middleware";
import { GuestSessionDto } from "../dto/guest.dto";

const router = Router();

router.post("/session", sesiTamuLimiter, validasi(GuestSessionDto), LikesController.mulaiSesiTamu);

export default router;
