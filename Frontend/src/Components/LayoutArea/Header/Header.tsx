import { NavLink } from "react-router-dom";
import "./Header.css";

export function Header() {
    return (
        <div className="Header">
            <span className="Header-logo">FullStack Template</span>
            <nav>
                <NavLink to="/home">Home</NavLink>
                <NavLink to="/health">Health</NavLink>
            </nav>
        </div>
    );
}
