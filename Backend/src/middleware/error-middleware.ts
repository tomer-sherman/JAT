import { NextFunction, Request, Response } from "express";
import { ClientError } from "../models/client-error";
import { StatusCode } from "../models/enums";

class ErrorMiddleware {

    public routeNotFound(request: Request, response: Response, next: NextFunction): void {
        next(new ClientError(StatusCode.NotFound, `Route ${request.method} ${request.originalUrl} not found.`));
    }

    public catchAll(err: any, request: Request, response: Response, next: NextFunction): void {
        if (err instanceof ClientError) {
            response.status(err.status).json({ message: err.message });
            return;
        }
        console.error(err);
        response.status(StatusCode.InternalServerError).json({ message: "Internal server error." });
    }
}

export const errorMiddleware = new ErrorMiddleware();
