import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteStaticCopy } from "vite-plugin-static-copy";

// https://vitejs.dev/config/
export default defineConfig({
  // GitHub Pages serves from /<repo>/ — set VITE_BASE in CI.
  base: process.env.VITE_BASE ?? "/",
  resolve: {
    tsconfigPaths: true,
  },
  worker: { format: "es" },
  plugins: [
    react(),
    tailwindcss(),
    // Python for coding exercises, which its worker loads by itself
    viteStaticCopy({
      targets: [
        {
          src: "node_modules/pyodide/{pyodide.mjs,pyodide.asm.mjs,pyodide.asm.wasm,pyodide-lock.json,python_stdlib.zip}",
          dest: "pyodide",
          rename: { stripBase: true },
        },
      ],
    }),
  ],
});
