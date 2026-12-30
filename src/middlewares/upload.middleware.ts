import { RequestHandler } from "express";
import multer from "multer";
import { AppError, ValidationError } from "../utils/AppError";
import { ErrorCode } from "../utils/errorCodes";

export const MAKS_UKURAN_GAMBAR = 4 * 1024 * 1024;   // 4 MB

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAKS_UKURAN_GAMBAR, files: 1, fields: 10 },
}).single("image");

export const uploadGambar: RequestHandler = (req, res, next) => {
    upload(req, res, (err: any) => {
        if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
            return next(new AppError("Ukuran gambar maksimal 4 MB", 413, ErrorCode.PAYLOAD_TOO_LARGE));
        }
        if (err) {
            return next(new ValidationError([{ field: "image", pesan: "Upload tidak valid: kirim satu file di field image" }]));
        }
        if (!req.is("multipart/form-data")) return next();

        const body: Record<string, unknown> = { ...req.body };
        if (typeof body.price === "string" && /^-?\d+$/.test(body.price)) body.price = Number(body.price);
        if (body.isAvailable === "true" || body.isAvailable === "false") body.isAvailable = body.isAvailable === "true";
        if (body.categoryId === "") body.categoryId = null;
        req.body = body;
        next();
    });
};
