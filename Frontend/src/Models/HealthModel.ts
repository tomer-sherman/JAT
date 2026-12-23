export interface HealthModel {
    status: "ok" | "error";
    database: "connected" | "disconnected";
    timestamp: string;
    uptimeSeconds: number;
    error?: string;
}
