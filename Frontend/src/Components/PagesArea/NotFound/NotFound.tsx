import { Link } from "react-router-dom";

export function NotFound() {
    return (
        <div className="NotFound page">
            <h1>Page not found</h1>
            <p>There is nothing at this address.</p>
            <Link className="button-hot" to="/home">Back to applications</Link>
        </div>
    );
}
