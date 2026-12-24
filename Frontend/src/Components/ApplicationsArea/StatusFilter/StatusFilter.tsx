import { ApplicationModel, ApplicationStatus } from "../../../Models/ApplicationModel";
import "./StatusFilter.css";

export type StatusChoice = ApplicationStatus | "all";

type StatusFilterProps = {
    applications: ApplicationModel[];
    value: StatusChoice;
    onChange: (value: StatusChoice) => void;
};

const choices: { value: StatusChoice; label: string }[] = [
    { value: "all", label: "All" },
    { value: "applied", label: "Applied" },
    { value: "interview", label: "Interview" },
    { value: "offer", label: "Offer" },
    { value: "rejected", label: "Rejected" },
    { value: "ghosted", label: "Ghosted" }
];

export function StatusFilter({ applications, value, onChange }: StatusFilterProps) {
    const count = (choice: StatusChoice) =>
        choice === "all" ? applications.length : applications.filter(app => app.status === choice).length;

    return (
        <div className="StatusFilter" role="group" aria-label="Filter by status">
            {choices.map(choice => (
                <button key={choice.value} className={choice.value} aria-pressed={choice.value === value} onClick={() => onChange(choice.value)}>
                    {choice.label} <span className="StatusFilter-count">{count(choice.value)}</span>
                </button>
            ))}
        </div>
    );
}
