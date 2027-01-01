import { RequestHandler } from "express";
import { authGuard } from "./auth.middleware";

export const authOpsional: RequestHandler = (req, res, next) => {
    if (!req.headers.authorization) return next();
    authGuard(req, res, next);
};
