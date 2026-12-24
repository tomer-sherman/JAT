import "./Footer.css";

export function Footer() {
    return (
        <div className="Footer">
            <span>© {new Date().getFullYear()} Job Application Tracker</span>
        </div>
    );
}
