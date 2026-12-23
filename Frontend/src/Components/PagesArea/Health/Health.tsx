import { useCallback, useEffect, useState } from "react";
import { HealthModel } from "../../../Models/HealthModel";
import { healthService } from "../../../Services/HealthService";
import "./Health.css";

export function Health() {
    const [health, setHealth] = useState<HealthModel>();
    const [backendError, setBackendError] = useState<string>();
    const [loading, setLoading] = useState(true);

    const check = useCallback(async () => {
        setLoading(true);
        setBackendError(undefined);
        try {
            setHealth(await healthService.getHealth());
        }
        catch {
            setHealth(undefined);
            setBackendError("Cannot reach the backend. Is it running on port 4000?");
        }
        finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { check(); }, [check]);

    return (
        <div className="Health">
            <h1>Health Check</h1>

            <ul>
                <li>
                    Backend: <Badge ok={!!health} label={health ? "connected" : backendError ? "unreachable" : "…"} />
                </li>
                <li>
                    Database: <Badge ok={health?.database === "connected"} label={health?.database ?? "…"} />
                </li>
            </ul>

            {backendError && <p className="Health-error">{backendError}</p>}
            {health?.error && <p className="Health-error">DB error: {health.error}</p>}
            {health && <p className="Health-meta">Checked at {new Date(health.timestamp).toLocaleTimeString()} · uptime {health.uptimeSeconds}s</p>}

            <button onClick={check} disabled={loading}>{loading ? "Checking…" : "Check again"}</button>
        </div>
    );
}

function Badge({ ok, label }: { ok: boolean; label: string }) {
    return <span className={`Health-badge ${ok ? "ok" : "bad"}`}>{label}</span>;
}
