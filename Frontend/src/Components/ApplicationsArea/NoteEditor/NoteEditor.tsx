import { KeyboardEvent, useState } from "react";
import { ApplicationModel } from "../../../Models/ApplicationModel";
import { applicationService } from "../../../Services/ApplicationService";
import { notify } from "../../../Utils/Notify";
import "./NoteEditor.css";

type NoteEditorProps = {
    application: ApplicationModel;
    onSaved: (application: ApplicationModel) => void;
};

type NoteState = "empty" | "saved" | "changed" | "saving" | "failed";

const stateText: Record<NoteState, string> = {
    empty: "Saves when you click away",
    saved: "Saved",
    changed: "Not saved yet",
    saving: "Saving…",
    failed: "Could not save, your text is still here"
};

// Saves with the button or Ctrl+Enter, and also when the text loses focus, so closing the panel doesn't drop the note.
export function NoteEditor({ application, onSaved }: NoteEditorProps) {
    const savedNote = application.notes ?? "";
    const [note, setNote] = useState(savedNote);
    const [saving, setSaving] = useState(false);
    const [failed, setFailed] = useState(false);
    const changed = note !== savedNote;

    let state: NoteState = savedNote ? "saved" : "empty";
    if (changed) state = failed ? "failed" : "changed";
    if (saving) state = "saving";

    const save = async () => {
        if (!changed || saving) return;
        setSaving(true);
        setFailed(false);
        try {
            onSaved(await applicationService.saveNote(application.id, note));
        }
        catch (err) {
            setFailed(true);
            notify.error("Could not save the note", err);
        }
        finally {
            setSaving(false);
        }
    };

    const handleKeys = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            save();
        }

        // Escape leaves the text first, only the next one closes the panel:
        if (event.key === "Escape") {
            event.stopPropagation();
            event.currentTarget.blur();
        }
    };

    return (
        <div className={`NoteEditor ${state}`}>
            <h3><label htmlFor="note">Notes</label></h3>
            <div className="NoteEditor-paper">
                <textarea
                    id="note"
                    dir="auto"
                    value={note}
                    maxLength={65535}
                    readOnly={saving}
                    onChange={event => setNote(event.target.value)}
                    onBlur={save}
                    onKeyDown={handleKeys}
                    placeholder="Contacts, interview details, follow-ups"
                />
                <div className="NoteEditor-footer">
                    <span className="NoteEditor-state" role="status">{stateText[state]}</span>
                    {(changed || saving) && (
                        <button className="button-hot" onClick={save} disabled={saving} title="Ctrl+Enter">Save note</button>
                    )}
                </div>
            </div>
        </div>
    );
}
