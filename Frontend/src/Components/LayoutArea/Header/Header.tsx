import { Link, NavLink } from "react-router-dom";
import { Logo } from "../Logo/Logo";
import "./Header.css";

export function Header() {
    return (
        <div className="Header">
            <Link to="/home" className="Header-logo">
                <Logo />
                <span>Job Application Tracker</span>
            </Link>
            <nav>
                <NavLink to="/home">Applications</NavLink>
            </nav>
        </div>
    );
}
