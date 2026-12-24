import { ApplicationStatus } from "../../../Models/ApplicationModel";
import "./StatusBadge.css";

const levels: Record<ApplicationStatus, number> = { rejected: 0, ghosted: 1, applied: 2, interview: 3, offer: 4 };

// Each status lights a different number of dots, more for a better chance, so the status never depends on color alone.
export function StatusBadge({ status }: { status: ApplicationStatus }) {
    return (
        <span className={`StatusBadge ${status}`}>
            <span className="StatusBadge-dots" aria-hidden="true">
                {[1, 2, 3, 4].map(step => <i key={step} className={step <= levels[status] ? "lit" : undefined} />)}
            </span>
            {status}
        </span>
    );
}
