class AppConfig {

    // Relative, so requests go through the Vite proxy (see vite.config.ts):
    public readonly apiUrl = import.meta.env.VITE_API_URL || "/api";

    public readonly applicationsUrl = `${this.apiUrl}/applications`;

    public getApplicationUrl(id: number): string {
        return `${this.applicationsUrl}/${id}`;
    }

    public getResumeUrl(id: number): string {
        return `${this.applicationsUrl}/resume/${id}`;
    }

    public getNoteUrl(id: number): string {
        return `${this.applicationsUrl}/note/${id}`;
    }
}

export const appConfig = new AppConfig();
