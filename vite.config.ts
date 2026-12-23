import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// "./" lets the site work from any folder, such as /data-modeling-site/ on GitHub Pages.
export default defineConfig({ base: "./", plugins: [react()], worker: { format: "es" } });
