import axios from "axios";
import { ApplicationModel } from "../Models/ApplicationModel";
import { appConfig } from "../Utils/AppConfig";

class ApplicationService {

    public async getAll(): Promise<ApplicationModel[]> {
        const response = await axios.get<ApplicationModel[]>(appConfig.applicationsUrl);
        return response.data;
    }

    public async getOne(id: number): Promise<ApplicationModel> {
        const response = await axios.get<ApplicationModel>(appConfig.getApplicationUrl(id));
        return response.data;
    }

    // Adds or replaces the note, and returns the updated application:
    public async saveNote(id: number, note: string): Promise<ApplicationModel> {
        const response = await axios.post<ApplicationModel>(appConfig.getNoteUrl(id), { note });
        return response.data;
    }
}

export const applicationService = new ApplicationService();
