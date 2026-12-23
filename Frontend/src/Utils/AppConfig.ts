class AppConfig {
    public readonly apiUrl = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
    public readonly healthUrl = `${this.apiUrl}/health`;
}

export const appConfig = new AppConfig();
