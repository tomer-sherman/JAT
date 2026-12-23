import { OkPacketParams } from "mysql2";
import { ApplicationModel } from "../models/application-model";
import { ClientError } from "../models/client-error";
import { StatusCode } from "../models/enums";
import { dal } from "../utils/dal";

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

        const sql = `insert into 
        applications(company_name,role,location,description,url,resume_path)
        values(?,?,?,?,?,?)`
        const values = [app.company_name, app.role, app.location, app.description, app.url, app.resume_path]

        const info = await dal.execute(sql, values) as OkPacketParams
        const id = info.insertId!;

        const application = await this.getOne(id);

        return application

    }

    public async updateApp(app: ApplicationModel): Promise<ApplicationModel> {

        app.validate()

        const sql = `update applications set company_name = ?, role = ?, location = ?, description = ?, url = ?, resume_path = ? where id = ?`
        const values = [app.company_name,app.role,app.location,app.description,app.url,app.resume_path, app.id]

        await dal.execute(sql,values) as OkPacketParams;
        
        const application = await this.getOne(app.id!)

        return application
    }

    

}

export const applicationService = new ApplicationService()