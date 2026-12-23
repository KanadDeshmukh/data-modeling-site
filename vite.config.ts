import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// "npm run build" makes the normal website in dist/.
// "npm run build:single" packs everything into one HTML file, handy for sharing a preview.
export default defineConfig(({ mode }) => {
  const single = mode === "single";
  return {
    base: "./",
    plugins: single ? [react(), viteSingleFile()] : [react()],
    build: { outDir: single ? "dist-single" : "dist" },
  };
});
