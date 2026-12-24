import { ReactNode } from "react";
import { ApplicationStatus } from "../../../Models/ApplicationModel";
import { StatusBadge } from "../StatusBadge/StatusBadge";
import "./CompareView.css";

type CompareViewProps = {
    company: string;
    role: string;
    status: ApplicationStatus;
    postingUrl: string | null;
    resumeUrl: string | null;
    description: string;
    loading: boolean;
    onClose: () => void;
    children?: ReactNode; // Shown below the job description
};

export function CompareView({ company, role, status, postingUrl, resumeUrl, description, loading, onClose, children }: CompareViewProps) {
    return (
        <aside className="CompareView" aria-label="CV and job description">
            <div className="CompareView-header">
                <div className="CompareView-title">
                    <h2 dir="auto">{company}</h2>
                    <p><span dir="auto">{role}</span></p>
                </div>
                <StatusBadge status={status} />
                {postingUrl && <a className="button-quiet" href={postingUrl} target="_blank" rel="noreferrer">Open posting</a>}
                <button className="button-hot" onClick={onClose}>Close</button>
            </div>

            <div className="CompareView-sides">
                <section>
                    <h3>CV</h3>
                    {/* The hash opens the PDF without its sidebar, fitted to the width. */}
                    {/* The key creates a new iframe per CV, so switching jobs adds nothing to the browser history. */}
                    {resumeUrl ? <iframe key={resumeUrl} src={`${resumeUrl}#navpanes=0&view=FitH`} title="CV" /> : <p>No CV saved</p>}
                </section>
                <section>
                    <h3>Job description</h3>
                    <div className={`CompareView-description ${loading ? "loading" : ""}`} dir="auto" tabIndex={0}>{description}</div>
                    {children}
                </section>
            </div>
        </aside>
    );
}
