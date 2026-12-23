import { Link } from "react-router-dom";

export function NotFound() {
    return (
        <div className="NotFound">
            <h1>404 - Page not found</h1>
            <Link to="/home">Back to home</Link>
        </div>
    );
}
