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
import {URL_GAMBAR_MENU} from "./utils/gambar";

export const app: Application = express();

if (isProd) {
    app.set("trust proxy", 1);
}

app.use(requestId);

app.use(helmet());
app.use(cors({
    origin: config.cors.origins,
    credentials: true,
}));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(requestLogger);
app.use(URL_GAMBAR_MENU, express.static(config.upload.menuDir, {
    setHeaders: (res) => res.setHeader("Cross-Origin-Resource-Policy", "cross-origin"),
}));
app.use("/api/v1", healthRoutes);
app.use("/api/v1", routes);
app.use(notFoundHandler);
app.use(errorHandler);