import { Link } from "react-router-dom";

export function Home() {
    return (
        <div className="Home">
            <h1>Home</h1>
            <p>React + TypeScript frontend, Node + Express + TypeScript backend, MySQL database.</p>
            <p>
                Open the <Link to="/health">Health</Link> page to check that the backend and database are connected.
            </p>
        </div>
    );
}
