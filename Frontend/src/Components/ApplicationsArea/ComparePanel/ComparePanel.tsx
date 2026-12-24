import { useEffect, useState } from "react";
import { ApplicationModel } from "../../../Models/ApplicationModel";
import { applicationService } from "../../../Services/ApplicationService";
import { appConfig } from "../../../Utils/AppConfig";
import { notify } from "../../../Utils/Notify";
import { CompareView } from "../CompareView/CompareView";
import { NoteEditor } from "../NoteEditor/NoteEditor";

type ComparePanelProps = {
    application: ApplicationModel;
    onClose: () => void;
};

// Loads the full application each time another one is selected.
export function ComparePanel({ application, onClose }: ComparePanelProps) {
    const [details, setDetails] = useState<ApplicationModel>();
    const [failed, setFailed] = useState(false);
    const id = application.id;

    useEffect(() => {
        // Set by the cleanup when the selection changes, so a late response is dropped:
        let ignore = false;
        setDetails(undefined);
        setFailed(false);

        applicationService.getOne(id)
            .then(app => { if (!ignore) setDetails(app); })
            .catch(err => {
                if (ignore) return;
                setFailed(true);
                notify.error("Could not load the description", err);
            });

        return () => { ignore = true; };
    }, [id]);

    useEffect(() => {
        const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
        document.addEventListener("keydown", closeOnEscape);
        return () => document.removeEventListener("keydown", closeOnEscape);
    }, [onClose]);

    // A save can finish after another application was selected, so only update the one it belongs to:
    const updateDetails = (saved: ApplicationModel) => {
        setDetails(current => current?.id === saved.id ? saved : current);
    };

    let description = "Loading description…";
    if (failed) description = "Could not load the description.";
    if (details) description = details.description || "No description saved";

    return (
        <CompareView
            company={application.company_name}
            role={application.role}
            status={application.status}
            postingUrl={application.url}
            resumeUrl={application.resume_path ? appConfig.getResumeUrl(id) : null}
            description={description}
            loading={!details && !failed}
            onClose={onClose}
        >
            {details && <NoteEditor key={details.id} application={details} onSaved={updateDetails} />}
        </CompareView>
    );
}
