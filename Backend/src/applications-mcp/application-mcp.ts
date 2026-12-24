import { toNodeHandler } from "@modelcontextprotocol/node"
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server"
import { Request, Response } from "express";
import { applicationTools } from "./application-tools";

class ApplicationMcp {

    private reqHandler = toNodeHandler(createMcpHandler(() => this.createMcpServer()));

    private createMcpServer(): McpServer {

        const server = new McpServer({ name: "job-application-tacker-mcp", version: "1.0.0" });
        applicationTools.registerTools(server)
        return server

    }

    handleRequest = async (request: Request, response: Response): Promise<void> => {
        await this.reqHandler(request, response, request.body);
    }



}

export const applicationMcp = new ApplicationMcp()