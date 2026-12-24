import { McpServer } from "@modelcontextprotocol/server";
import { applicationService } from "../services/application-service";
import { ApplicationModel, ApplicationSchema } from "../models/application-model";

class ApplicationTools {

    public registerTools(server: McpServer): void {
        this.regGetAll(server);
        this.addOne(server)
    }

    private regGetAll(server: McpServer): void {

        const name = "get_all_job_applications";
        const schema = { description: "Gets all the job applications data" };
        server.registerTool(name, schema, async () => {
            this.logTool(name)
            return this.modelRes(await applicationService.getAll())
        });
    }

    private addOne(server: McpServer): void {
        const name = "add_one_job_application";
        const schema = {
            description: "Add one job application after user confirms he applied.",
            inputSchema: ApplicationSchema.omit({id: true, applied_at: true, updated_at: true})
        }

        server.registerTool(name, schema, async (app) => {
            this.logTool(name);
            const model = new ApplicationModel(app as any)
            return this.modelRes(await applicationService.addApplication(model))
        })

    }

    private logTool(name: string): void {
        console.log("Tool: " + name, " activated");
    }


    private modelRes(data: unknown) {
        const modelRes = { content: [{ type: "text" as const, text: JSON.stringify(data) }] }
        return modelRes
    }

}

export const applicationTools = new ApplicationTools();