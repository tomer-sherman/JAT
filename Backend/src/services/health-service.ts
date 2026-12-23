import { dal } from "../utils/dal";
import { HealthModel } from "../models/health-model";

class HealthService {

    // Checks the server and the MySQL connection.
    public async getHealth(): Promise<HealthModel> {
        const timestamp = new Date().toISOString();
        const uptime = Math.round(process.uptime());
        try {
            await dal.execute("SELECT 1");
            return new HealthModel("ok", "connected", timestamp, uptime);
        }
        catch (err: any) {
            return new HealthModel("error", "disconnected", timestamp, uptime, err?.message || "Unknown database error");
        }
    }
}

export const healthService = new HealthService();
