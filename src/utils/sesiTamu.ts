import { createHmac, randomUUID } from "crypto";
import { Request, Response } from "express";
import { isUUID } from "class-validator";
import jwt from "jsonwebtoken";
import { config } from "../config/env.config";

const COOKIE_PASS = "guest_pass";
const MASA_PASS_DETIK = 3 * 60 * 60;

const secretTamu = createHmac("sha256", config.jwt.secret).update("tiket-tamu").digest("hex");

const opsiCookie = {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: "strict",
    path: "/api/v1",
} as const;

export function ambilSesiTamu(req: Request, res: Response): string {
    const lama: unknown = req.cookies?.guest_session;
    if (typeof lama === "string" && isUUID(lama)) return lama;

    const baru = randomUUID();
    res.cookie("guest_session", baru, { ...opsiCookie, maxAge: 24 * 60 * 60 * 1000 });
    return baru;
}

export function beriTiketTamu(req: Request, res: Response, tableId: string): void {
    const tiket = jwt.sign({ sid: ambilSesiTamu(req, res), tableId }, secretTamu, { expiresIn: MASA_PASS_DETIK });
    res.cookie(COOKIE_PASS, tiket, { ...opsiCookie, maxAge: MASA_PASS_DETIK * 1000 });
}

export function bacaTiketTamu(req: Request): { sid: string; tableId: string } | null {
    try {
        return jwt.verify(req.cookies?.[COOKIE_PASS], secretTamu) as { sid: string; tableId: string };
    } catch {
        return null;
    }
}
