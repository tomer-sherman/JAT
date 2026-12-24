import { OkPacketParams } from "mysql2";
import { ApplicationModel, ApplicationStatus } from "../models/application-model";
import { ClientError } from "../models/client-error";
import { StatusCode } from "../models/enums";
import { dal } from "../utils/dal";
import path from "path";
import { readdir, stat } from "fs/promises";

class ApplicationService {


    public async getAll(): Promise<ApplicationModel[]> {

        const sql = "select * from applications";
        const apps = await dal.execute(sql) as ApplicationModel[];
        return apps

    }

    public async getOne(id: number): Promise<ApplicationModel> {

        const sql = `select * from applications where id = ?`
        const values = [id]
        const appArr = await dal.execute(sql, values) as ApplicationModel[];
        const app = appArr[0];
        if (!app) throw new ClientError(StatusCode.NotFound, `Application ${id} not found.`)

        return app
    }

    public async deleteById(id: number): Promise<void> {

        const sql = `delete from applications where id = ?`
        const values = [id]
        await dal.execute(sql, values)
    }

    public async addApplication(app: ApplicationModel): Promise<ApplicationModel> {

        app.validate()

        // The status column is not null, so a missing status is saved as "applied":
        const status: ApplicationStatus = app.status ?? "applied"

        const sql = `insert into 
        applications(company_name,role,location,description,url,resume_path,notes,status)
        values(?,?,?,?,?,?,?,?)`
        const values = [app.company_name, app.role, app.location, app.description, app.url, app.resume_path, app.notes, status]

        const info = await dal.execute(sql, values) as OkPacketParams
        const id = info.insertId!;

        const application = await this.getOne(id);

        return application

    }

    public async updateApp(app: ApplicationModel): Promise<ApplicationModel> {

        app.validate()

        // A missing status keeps the current value:
        const sql = `update applications set company_name = ?, role = ?, location = ?, description = ?, url = ?, resume_path = ?, notes = ?, status = coalesce(?, status) where id = ?`
        const values = [app.company_name, app.role, app.location, app.description, app.url, app.resume_path, app.notes, app.status, app.id]

        await dal.execute(sql, values) as OkPacketParams;

        const application = await this.getOne(app.id!)

        return application
    }

    public async getResumeFilePath(id: number): Promise<string> {
        const application = await this.getOne(id);
        if (!application?.resume_path) throw new ClientError(404, `No resume saved for application ${id}.`);

        const resumePath = path.resolve(application.resume_path);
        const stats = await stat(resumePath).catch(() => null);
        if (!stats?.isFile()) throw new ClientError(404, "Resume file not found.");


        const isPdf = (name: string) => name.toLowerCase().endsWith(".pdf");

        if (stats.isFile()) {
            if (!isPdf(resumePath)) throw new ClientError(404, "The resume path isn't a PDF.");
            return resumePath;
        }

        const pdfs = (await readdir(resumePath)).filter(isPdf);
        if (pdfs.length === 0) throw new ClientError(404, "No PDF found in the resume folder.");
        if (pdfs.length > 1) throw new ClientError(409, `Several PDFs found: ${pdfs.join(", ")}`);

        return path.join(resumePath, pdfs[0]);
    }

    public async upsertNote(id: number, note: string): Promise<ApplicationModel> {

        // getOne returns a plain database row, and updateApp needs a real model to validate:
        const app = new ApplicationModel(await this.getOne(id));
        app.notes = note;
        const dbApp = await this.updateApp(app);

        return dbApp;
    }

}

export const applicationService = new ApplicationService()