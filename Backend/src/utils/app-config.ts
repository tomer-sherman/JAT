import dotenv from "dotenv";

dotenv.config();

class AppConfig {
    public readonly port = Number(process.env.PORT) || 4000;
    public readonly frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

    public readonly mysqlHost = process.env.MYSQL_HOST || "localhost";
    public readonly mysqlPort = Number(process.env.MYSQL_PORT) || 3306;
    public readonly mysqlUser = process.env.MYSQL_USER || "root";
    public readonly mysqlPassword = process.env.MYSQL_PASSWORD || "";
    public readonly mysqlDatabase = process.env.MYSQL_DATABASE || undefined;

    public readonly mcpSecret = process.env.MCP_SECRET!;
}

export const appConfig = new AppConfig();
