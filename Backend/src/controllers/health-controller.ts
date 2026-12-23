import express, { Request, Response, Router } from "express";
import { healthService } from "../services/health-service";
import { StatusCode } from "../models/enums";

class HealthController {

    // Router holding this controller's routes:
    public readonly router: Router = express.Router();

    public constructor() {
        this.router.get("/api/health", this.getHealth);
    }

    // GET http://localhost:4000/api/health
    private async getHealth(request: Request, response: Response): Promise<void> {
        const health = await healthService.getHealth();
        const status = health.database === "connected" ? StatusCode.OK : StatusCode.ServiceUnavailable;
        response.status(status).json(health);
    }
}

export const healthController = new HealthController();

