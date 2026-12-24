import { useCallback, useEffect, useMemo, useState } from "react";
import { ApplicationModel } from "../../../Models/ApplicationModel";
import { applicationService } from "../../../Services/ApplicationService";
import { notify } from "../../../Utils/Notify";
import { ApplicationTable } from "../../ApplicationsArea/ApplicationTable/ApplicationTable";
import { ComparePanel } from "../../ApplicationsArea/ComparePanel/ComparePanel";
import { HeatField } from "../../ApplicationsArea/HeatField/HeatField";
import { StatusChoice, StatusFilter } from "../../ApplicationsArea/StatusFilter/StatusFilter";
import "./Home.css";

const noApplications: ApplicationModel[] = [];

// Loads all applications and remembers which one is open in the compare panel.
export function Home() {
    const [applications, setApplications] = useState<ApplicationModel[]>();
    const [failed, setFailed] = useState(false);
    const [selected, setSelected] = useState<ApplicationModel>();
    const [hoveredId, setHoveredId] = useState<number>();
    const [status, setStatus] = useState<StatusChoice>("all");
    const [search, setSearch] = useState("");

    useEffect(() => {
        let ignore = false;

        applicationService.getAll()
            .then(all => { if (!ignore) setApplications(all); })
            .catch(err => {
                if (ignore) return;
                setFailed(true);
                notify.error("Could not load applications", err);
            });

        return () => { ignore = true; };
    }, []);

    const closePanel = useCallback(() => setSelected(undefined), []);

    // Newest first, narrowed by the status and the search text:
    const shown = useMemo(() => {
        const text = search.trim().toLowerCase();
        return (applications ?? noApplications)
            .filter(app => status === "all" || app.status === status)
            .filter(app => [app.company_name, app.role, app.location].some(field => field?.toLowerCase().includes(text)))
            .sort((a, b) => b.applied_at.localeCompare(a.applied_at) || b.id - a.id);
    }, [applications, status, search]);

    const clearFilters = () => {
        setStatus("all");
        setSearch("");
    };

    return (
        <div className={`Home ${selected ? "with-panel" : ""}`}>
            <section className="Home-hero">
                <HeatField applications={applications ?? noApplications} activeId={hoveredId ?? selected?.id} />
                <div className="Home-content">
                    <h1>{getHeadline(applications, failed)}</h1>
                    <p>{getSummary(applications)}</p>
                </div>
            </section>

            <div className="Home-content Home-list">
                {failed && (
                    <div className="Home-message">
                        <p>The backend or its database may be down. Check what is running, then reload the page.</p>
                    </div>
                )}

                {!failed && !applications && (
                    <div className="Home-loading" role="status" aria-label="Loading applications"><i /><i /><i /><i /></div>
                )}

                {applications?.length === 0 && (
                    <div className="Home-message">
                        <p>No applications yet. Ask Claude to add one after you apply, and it will show up here.</p>
                    </div>
                )}

                {applications && applications.length > 0 && <>
                    <div className="Home-tools">
                        <StatusFilter applications={applications} value={status} onChange={setStatus} />
                        <input
                            type="search"
                            dir="auto"
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                            placeholder="Search company, role or location"
                            aria-label="Search applications"
                        />
                    </div>

                    {shown.length > 0
                        ? <ApplicationTable applications={shown} selectedId={selected?.id} onViewCv={setSelected} onHover={setHoveredId} />
                        : (
                            <div className="Home-message">
                                <p>No applications match these filters.</p>
                                <button className="button-quiet" onClick={clearFilters}>Clear filters</button>
                            </div>
                        )}
                </>}
            </div>

            {selected && <ComparePanel application={selected} onClose={closePanel} />}
        </div>
    );
}

function getHeadline(applications: ApplicationModel[] | undefined, failed: boolean): string {
    if (failed) return "Could not load applications";
    if (!applications) return "Loading applications";
    const open = applications.filter(app => app.status !== "rejected" && app.status !== "ghosted").length;
    return `${open} ${open === 1 ? "application" : "applications"} in play`;
}

// e.g. "1 offer, 2 in interviews, 5 waiting for a reply"
function getSummary(applications: ApplicationModel[] = noApplications): string {
    const count = (status: ApplicationModel["status"]) => applications.filter(app => app.status === status).length;
    const [offers, interviews, waiting] = [count("offer"), count("interview"), count("applied")];
    return [
        offers && `${offers} ${offers === 1 ? "offer" : "offers"}`,
        interviews && `${interviews} in interviews`,
        waiting && `${waiting} waiting for a reply`
    ].filter(Boolean).join(", ");
}
