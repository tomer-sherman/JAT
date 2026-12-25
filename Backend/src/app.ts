import express from "express";
import cors from "cors";
import { styleText } from "node:util";
import { appConfig } from "./utils/app-config";
import { healthController } from "./controllers/health-controller";
import { errorMiddleware } from "./middleware/error-middleware";
import { applicationMcp } from "./applications-mcp/application-mcp";
import { appsController } from "./controllers/application-controller";
import { updatedGhostedApplications } from "./startup/update-ghosted";
import { mcpProtector } from "./middleware/mcp-protector";

class App {

    public async run(): Promise<void> {
        const server = express();

        await updatedGhostedApplications();

        server.use(cors({ origin: appConfig.frontendUrl }));
        server.use(express.json());

        // Mcp server
        server.use("/mcp", mcpProtector.verifyTokenHeader ,applicationMcp.handleRequest);

        // Routes
        server.use(healthController.router);
        server.use(appsController.router)

        // Errors
        server.use(errorMiddleware.routeNotFound);
        server.use(errorMiddleware.catchAll);

        server.listen(appConfig.port, () => {
            const baseUrl = `http://localhost:${appConfig.port}`;
            console.log(`${styleText(["green", "bold"], "✔ Backend listening on")} ${styleText(["cyan", "underline"], baseUrl)}`);
            console.log(`${styleText("dim", "  Health check:")}${styleText(["cyan", "underline"], `${baseUrl}/api/health`)}`);
        });
    }
}

const app = new App();
app.run();
