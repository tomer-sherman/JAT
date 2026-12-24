import { CSSProperties, PointerEvent, useEffect, useRef } from "react";
import { ApplicationModel } from "../../../Models/ApplicationModel";
import { formatDate, formatDaysAgo } from "../../../Utils/FormatDate";
import { StatusBadge } from "../StatusBadge/StatusBadge";
import "./ApplicationTable.css";

type ApplicationTableProps = {
    applications: ApplicationModel[];
    selectedId?: number;
    onViewCv: (application: ApplicationModel) => void;
    onHover: (id?: number) => void;
};

// Moves the warm spot in the row's background to where the pointer is (see --pointer-x in the CSS).
function followPointer(event: PointerEvent<HTMLTableRowElement>) {
    const row = event.currentTarget;
    row.style.setProperty("--pointer-x", `${event.clientX - row.getBoundingClientRect().left}px`);
}

export function ApplicationTable({ applications, selectedId, onViewCv, onHover }: ApplicationTableProps) {
    const selectedRow = useRef<HTMLTableRowElement>(null);

    // Opening the panel folds the rows into cards, which can push the selected one off screen:
    useEffect(() => { selectedRow.current?.scrollIntoView({ block: "nearest" }); }, [selectedId]);

    return (
        <table className="ApplicationTable">
            <thead>
                <tr>
                    <th>Application</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Applied</th>
                    <th>Job posting</th>
                    <th>CV</th>
                </tr>
            </thead>
            <tbody>
                {applications.map((app, i) => (
                    <tr
                        key={app.id}
                        ref={app.id === selectedId ? selectedRow : undefined}
                        className={app.id === selectedId ? "selected" : undefined}
                        style={{ "--order": Math.min(i, 12) } as CSSProperties}
                        onPointerEnter={() => onHover(app.id)}
                        onPointerLeave={() => onHover(undefined)}
                        onPointerMove={followPointer}
                    >
                        <td className="ApplicationTable-title">
                            <span className="ApplicationTable-company" dir="auto">{app.company_name}</span>
                            <span className="ApplicationTable-role" dir="auto">{app.role}</span>
                        </td>
                        <td className="ApplicationTable-location"><span dir="auto">{app.location || "—"}</span></td>
                        <td className="ApplicationTable-status"><StatusBadge status={app.status} /></td>
                        <td className="ApplicationTable-date"><time dateTime={app.applied_at} title={formatDate(app.applied_at)}>{formatDaysAgo(app.applied_at)}</time></td>
                        <td className="ApplicationTable-posting">{app.url ? <a href={app.url} target="_blank" rel="noreferrer">Open posting</a> : "—"}</td>
                        <td className="ApplicationTable-cv">
                            {/* The button's hit area covers the whole row */}
                            <button
                                className="button-quiet"
                                aria-label={`View CV for ${app.company_name}, ${app.role}`}
                                aria-pressed={app.id === selectedId}
                                onClick={() => onViewCv(app)}
                            >
                                View CV
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
