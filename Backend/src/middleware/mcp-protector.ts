import { NextFunction, Request, Response } from "express";
import { ClientError } from "../models/client-error";
import { StatusCode } from "../models/enums";
import { appConfig } from "../utils/app-config";

class McpProtector {

    public async verifyTokenHeader(request: Request, response: Response, next: NextFunction): Promise<void> {

        const headerToken = request.header("x-api-secret");
        if(!headerToken || headerToken !== appConfig.mcpSecret) throw new ClientError(StatusCode.Unauthorized, "You are unouthorized");
        next()
    }

}

export const mcpProtector = new McpProtector();
