import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vitejs.dev/config/
export default defineConfig({
  // GitHub Pages serves from /<repo>/ — set VITE_BASE in CI.
  base: process.env.VITE_BASE ?? "/",
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [react(), tailwindcss()],
});
