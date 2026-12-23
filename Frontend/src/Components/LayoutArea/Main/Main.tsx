import { Navigate, Route, Routes } from "react-router-dom";
import { Home } from "../../PagesArea/Home/Home";
import { Health } from "../../PagesArea/Health/Health";
import { NotFound } from "../../PagesArea/NotFound/NotFound";

// Main is the routing component: the page shown here changes with the URL.
export function Main() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<Home />} />
            <Route path="/health" element={<Health />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}
