import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  resolve: { alias: {
    "@": fileURLToPath(new URL("../src", import.meta.url)),
    "next/link": fileURLToPath(new URL("./navigation.tsx", import.meta.url)),
    "next/navigation": fileURLToPath(new URL("./navigation.tsx", import.meta.url)),
  }},
  esbuild: { jsx: "automatic" },
  build: { outDir: "dist", emptyOutDir: true, target: "es2020" },
});
