export type DbStatus = "connected" | "disconnected";

export class HealthModel {
    public constructor(
        public status: "ok" | "error",
        public database: DbStatus,
        public timestamp: string,
        public uptimeSeconds: number,
        public error?: string
    ) { }
}
