import z from "zod";
import { ClientError } from "./client-error";
import { StatusCode } from "./enums";

// Application Schema (matches the "applications" table in Database/schema.sql):
const ApplicationSchema = z.object({
    id: z.number().int().positive().optional(),
    company_name: z.string().trim().min(1).max(255),
    role: z.string().trim().min(1).max(255),
    location: z.string().max(255).nullable().optional(),
    description: z.string().max(65535).nullable().optional(),
    url: z.url().max(2048).nullable().optional(),
    resume_path: z.string().max(1024).nullable().optional(), // Local path to the resume_path PDF.
    applied_at: z.date().optional(), // Set by the database.
    updated_at: z.date().optional()  // Set by the database.
});

// Application Interface (I = Interface):
type IApplicationModel = z.infer<typeof ApplicationSchema>;

export class ApplicationModel implements IApplicationModel {

    public id?: number;
    public company_name: string;
    public role: string;
    public location?: string | null;
    public description?: string | null;
    public url?: string | null;
    public resume_path?: string | null;
    public applied_at?: Date;
    public updated_at?: Date;

    public constructor(application: ApplicationModel) {
        this.id = application.id;
        this.company_name = application.company_name;
        this.role = application.role;
        this.location = application.location;
        this.description = application.description;
        this.url = application.url;
        this.resume_path = application.resume_path;
        this.applied_at = application.applied_at;
        this.updated_at = application.updated_at;
    }

    public validate(): void {
        const result = ApplicationSchema.safeParse(this);
        if (!result.success) {
            const message = result.error.issues[0].path + ": " + result.error.issues[0].message;
            throw new ClientError(StatusCode.UnprocessableContent, message);
        }
    }
}
