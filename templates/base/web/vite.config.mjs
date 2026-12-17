import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import framework from "{{VITE_PLUGIN}}";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  base: "./",
  plugins: [framework()],
  build: { target: "chrome110" },
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
});
