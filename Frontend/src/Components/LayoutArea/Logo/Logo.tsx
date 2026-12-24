import { CSSProperties } from "react";
import "./Logo.css";

// Same drawing as public/favicon.svg: a dot-matrix "J" that heats up from tail to tip.
const dots = [
    { x: 8.5, y: 19.5, color: "var(--heat-1)" },
    { x: 15, y: 26, color: "var(--heat-2)" },
    { x: 21.5, y: 19.5, color: "var(--heat-3)" },
    { x: 21.5, y: 12.4, color: "var(--heat-4)" },
    { x: 21.5, y: 5.4, color: "var(--heat-5)" }
];

export function Logo() {
    return (
        <svg className="Logo" viewBox="0 0 32 32" aria-hidden="true">
            {dots.map((dot, i) => (
                <circle key={i} cx={dot.x} cy={dot.y} r="3.4" fill={dot.color} style={{ "--step": i } as CSSProperties} />
            ))}
        </svg>
    );
}
