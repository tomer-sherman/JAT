import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    
    server: {
        port: 5173,
        // The app uses relative URLs, and Vite forwards them to the backend:
        proxy: { "/api": "http://localhost:4000" },
        open: true
    }
});
