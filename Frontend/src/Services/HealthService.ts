import { HealthModel } from "../Models/HealthModel";
import { appConfig } from "../Utils/AppConfig";

class HealthService {

    // The backend answers 503 (with a body) when the DB is down, so read the body either way.
    public async getHealth(): Promise<HealthModel> {
        const response = await fetch(appConfig.healthUrl);
        return await response.json() as HealthModel;
    }
}

export const healthService = new HealthService();
