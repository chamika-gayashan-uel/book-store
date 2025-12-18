import { NextFunction, Request, Response, } from "express";
import { verifyToken } from "../services/token";

export const authHandler = (req: Request, res: Response, next: NextFunction) => {
    try {
        // Get Authorization header (expected format: "Bearer <token>")
        const authorization = req.headers["authorization"];
        if (!authorization) {
            return next(Error("Unauthorized"));
        }

        // Extract token from header
        const token = authorization.split(" ")[1];

        // Verify token and decode payload
        const payload = verifyToken(token);

        // Attach authenticated user info to request
        req.body.userId = payload.userId;
        req.body.role = payload.role;

        // Continue to next middleware/handler
        next();
    } catch (error) {
        // Handle invalid or expired token
        next(error);
    }
};
