export type ApplicationStatus = "applied" | "interview" | "offer" | "rejected" | "ghosted";

export type ApplicationModel = {
    id: number;
    company_name: string;
    role: string;
    location: string | null;
    description: string | null;
    url: string | null;
    resume_path: string | null;
    notes: string | null;
    status: ApplicationStatus;
    applied_at: string;
    updated_at: string;
};
