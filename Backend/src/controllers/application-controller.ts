import express, { Request, Response, Router } from "express";
import { healthService } from "../services/health-service";
import { StatusCode } from "../models/enums";
import { applicationService } from "../services/application-service";
import { ApplicationModel } from "../models/application-model";

class AppsController {

    // Router holding this controller's routes:
    public readonly router: Router = express.Router();

    public constructor() {
        this.router.get("/api/applications", this.getAll);
        this.router.get("/api/applications/:id", this.getOne);
        this.router.post("/api/applications/:id", this.addOne);
        this.router.delete("/api/applications/:id", this.deleteOne);
        this.router.put("/api/applications/:id", this.update);
    }

    private async getAll(request: Request, response: Response): Promise<void> {

        const apps = await applicationService.getAll()
        response.json(apps)
    }

    private async getOne(request: Request, response: Response): Promise<void> {

        const id = +request.params.id
        const app = await applicationService.getOne(id)
        response.json(app)
    }

    private async deleteOne(request: Request, response: Response): Promise<void> {
        const id = +request.params.id
        await applicationService.deleteById(id)
        response.status(StatusCode.NoContent)
    }

    private async addOne(request: Request, response: Response): Promise<void> {

      const app = new ApplicationModel(request.body);
      const dbApp = await applicationService.addApplication(app);
      response.status(StatusCode.Created).json(dbApp);

    }

    private async update(request: Request, response: Response): Promise<void> {

        request.body.id = +request.params.id
        const app = new ApplicationModel(request.body)
        const dbApp = await applicationService.updateApp(app)

        response.json(dbApp)

    }


    

}

const appsController = new AppsController();

