// src/app.ts — urutan middleware sekarang
import helmet from "helmet";
import cors from "cors";
import { requestId } from "./middlewares/requestId.middleware";
import {requestLogger} from "./middlewares/logger.middleware";
import {Application} from "express";
import healthRoutes from "./routes/health.routes";
import routes from "./routes";
import {errorHandler, notFoundHandler} from "./middlewares/error.middleware";
import {config, isProd} from "./config/env.config";
import express from "express";
import cookieParser from "cookie-parser";

export const app: Application = express();

if (isProd) {
    app.set("trust proxy", 1);
}

app.use(requestId);                                  // 1. beri ID dulu, supaya semua log punya ID

app.use(helmet());                                   // 2. security header standar
app.use(cors({
    origin: config.cors.origins,                       //    daftar origin yang diizinkan
    credentials: true,
}));
app.use(express.json({ limit: "1mb" }));             // 3. batasi ukuran body
app.use(cookieParser());
app.use(requestLogger);                              // 4. log request
app.use("/api/v1", healthRoutes);
app.use("/api/v1", routes);                             // 5. route aplikasi
app.use(notFoundHandler);                            // 6. 404
app.use(errorHandler);                               // 7. error handler PALING AKHIR