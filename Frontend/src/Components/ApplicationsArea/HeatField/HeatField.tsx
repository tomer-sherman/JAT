import { useEffect, useRef } from "react";
import { ApplicationModel, ApplicationStatus } from "../../../Models/ApplicationModel";
import { createHeatRenderer, maxSpots, Spot } from "./heat-renderer";
import "./HeatField.css";

type HeatFieldProps = {
    applications: ApplicationModel[];
    activeId?: number;
};

const statusHeat: Record<ApplicationStatus, number> = { rejected: 0.16, ghosted: 0.16, applied: 0.56, interview: 0.86, offer: 1.1 };
const frameMs = 1000 / 40;

// A dot-matrix thermal image of the job search: one hot spot per application, hotter as it progresses.
// The active application (hovered or open) flares up, and the pointer leaves some warmth behind.
export function HeatField({ applications, activeId }: HeatFieldProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const latest = useRef({ applications, activeId });
    const redraw = useRef<() => void>(undefined);

    useEffect(() => {
        latest.current = { applications, activeId };
        redraw.current?.();
    }, [applications, activeId]);

    useEffect(() => {
        const canvas = canvasRef.current!;
        const renderer = createHeatRenderer(canvas);
        if (!renderer) return; // No WebGL: the page background stays plain.

        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const flares = new Map<number, number>();
        const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, heat: 0 };
        let frame = 0;
        let lastDraw = 0;
        let visible = true;

        const draw = (now: number) => {
            const { applications, activeId } = latest.current;
            const still = motion.matches;
            const seconds = still ? 12 : now / 1000;

            const spots = applications.slice(0, maxSpots).map(({ id, status }): Spot => {
                const target = id === activeId ? 1 : 0;
                const flare = still ? target : (flares.get(id) ?? 0) + (target - (flares.get(id) ?? 0)) * 0.14;
                flares.set(id, flare);

                // Spread by id, so each application keeps its own place in the field:
                return {
                    x: (id * 0.7549 + 0.12) % 1 + Math.sin(seconds * 0.31 + id * 2.1) * 0.05,
                    y: (id * 0.5698 + 0.2) % 1 + Math.cos(seconds * 0.37 + id * 1.3) * 0.09,
                    heat: statusHeat[status] + flare * 0.6,
                    size: 0.8 + statusHeat[status] * 0.35 + flare * 0.3
                };
            });

            pointer.x += (pointer.targetX - pointer.x) * 0.16;
            pointer.y += (pointer.targetY - pointer.y) * 0.16;
            pointer.heat *= 0.965;

            renderer.draw(seconds, spots, { x: pointer.x, y: pointer.y, heat: still ? 0 : pointer.heat });
        };

        const loop = (now: number) => {
            frame = requestAnimationFrame(loop);
            if (now - lastDraw < frameMs) return;
            lastDraw = now;
            draw(now);
        };

        // Animate only while on screen, and draw single frames when the user prefers reduced motion:
        const restart = () => {
            cancelAnimationFrame(frame);
            if (motion.matches) draw(0);
            else if (visible) frame = requestAnimationFrame(loop);
        };

        const onPointerMove = (event: PointerEvent) => {
            const box = canvas.getBoundingClientRect();
            if (event.clientY > box.bottom) return;
            pointer.targetX = event.clientX - box.left;
            pointer.targetY = event.clientY - box.top;
            if (pointer.heat < 0.05) {
                pointer.x = pointer.targetX;
                pointer.y = pointer.targetY;
            }
            pointer.heat = Math.min(0.75, pointer.heat + 0.06);
        };

        const resizing = new ResizeObserver(() => {
            renderer.resize();
            if (motion.matches) draw(0);
        });
        const watching = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            restart();
        });

        redraw.current = () => { if (motion.matches) draw(0); };
        resizing.observe(canvas);
        watching.observe(canvas);
        motion.addEventListener("change", restart);
        window.addEventListener("pointermove", onPointerMove, { passive: true });

        return () => {
            cancelAnimationFrame(frame);
            redraw.current = undefined;
            resizing.disconnect();
            watching.disconnect();
            motion.removeEventListener("change", restart);
            window.removeEventListener("pointermove", onPointerMove);
            renderer.dispose();
        };
    }, []);

    return <canvas ref={canvasRef} className="HeatField" aria-hidden="true" />;
}
