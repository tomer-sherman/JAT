import { McpServer } from "@modelcontextprotocol/server";
import { applicationService } from "../services/application-service";
import { ApplicationModel, ApplicationSchema } from "../models/application-model";

class ApplicationTools {

    public registerTools(server: McpServer): void {
        this.regGetAll(server);
        this.getOne(server);
        this.addOne(server);
        this.updateOne(server);
        this.deleteOne(server);
    }

    private regGetAll(server: McpServer): void {

        const name = "get_all_job_applications";
        const schema = { description: "Gets all the job applications data" };
        server.registerTool(name, schema, async () => {
            this.logTool(name)
            return this.modelRes(((await applicationService.getAll())).map(({description, ...rest})=>rest ))
        });
    }

    private getOne(server: McpServer): void {
        const name = "get_one_job_application";
        const schema = {
            description: "Gets one job application by its id.",
            inputSchema: ApplicationSchema.pick({ id: true }).required()
        }

        server.registerTool(name, schema, async ({ id }) => {
            this.logTool(name);
            return this.modelRes(await applicationService.getOne(id))
        })

    }

    private addOne(server: McpServer): void {
        const name = "add_one_job_application";
        const schema = {
            description: "Add one job application after user confirms he applied.",
            inputSchema: ApplicationSchema.omit({ id: true, applied_at: true, updated_at: true })
        }

        server.registerTool(name, schema, async (app) => {
            this.logTool(name);
            const model = new ApplicationModel(app as any)
            return this.modelRes(await applicationService.addApplication(model))
        })

    }

    private updateOne(server: McpServer): void {
        const name = "update_one_job_application";
        const schema = {
            description: "Update one existing job application by its id. Send only the fields that should change, omitted fields keep their current value. Send null to clear an optional field.",
            inputSchema: ApplicationSchema.omit({ applied_at: true, updated_at: true }).partial().required({ id: true })
        }

        server.registerTool(name, schema, async (changes) => {
            this.logTool(name);

            // The service updates all columns, so merge the changes into the existing application:
            const existing = await applicationService.getOne(changes.id);
            const model = new ApplicationModel({ ...existing, ...changes } as ApplicationModel)
            return this.modelRes(await applicationService.updateApp(model))
        })

    }

    private deleteOne(server: McpServer): void {
        const name = "delete_one_job_application";
        const schema = {
            description: "Permanently delete one job application by its id, after user confirms the deletion. Returns the deleted application.",
            inputSchema: ApplicationSchema.pick({ id: true }).required()
        }

        server.registerTool(name, schema, async ({ id }) => {
            this.logTool(name);

            // Throws not found if there is no such application:
            const app = await applicationService.getOne(id);
            await applicationService.deleteById(id);
            return this.modelRes({ deleted: app })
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