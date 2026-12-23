import express from "express";
import cors from "cors";
import { styleText } from "node:util";
import { appConfig } from "./utils/app-config";
import { healthController } from "./controllers/health-controller";
import { errorMiddleware } from "./middleware/error-middleware";

const server = express();

server.use(cors({ origin: appConfig.frontendUrl }));
server.use(express.json());

// Routes
server.use(healthController.router);

// Errors
server.use(errorMiddleware.routeNotFound);
server.use(errorMiddleware.catchAll);

server.listen(appConfig.port, () => {
    const baseUrl = `http://localhost:${appConfig.port}`;
    console.log(`${styleText(["green", "bold"], "✔ Backend listening on")} ${styleText(["cyan", "underline"], baseUrl)}`);
    console.log(`${styleText("dim", "  Health check:")}${styleText(["cyan", "underline"], `${baseUrl}/api/health`)}`);
});
