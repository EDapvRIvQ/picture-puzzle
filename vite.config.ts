import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { serviceWorkerSource, shellFiles } from "./src/offline";

function offlineWorker(): Plugin {
  return {
    name: "offline-worker",
    apply: "build",
    generateBundle(_options, bundle) {
      const files = new Set(shellFiles());
      for (const item of Object.values(bundle)) {
        if (item.fileName === "sw.js") continue;
        files.add(`./${item.fileName}`);
      }
      this.emitFile({
        type: "asset",
        fileName: "sw.js",
        source: serviceWorkerSource([...files]),
      });
    },
  };
}

export default defineConfig({
  // Relative base so the built folder works on GitHub Pages at /picture-puzzle/.
  base: "./",
  plugins: [react(), offlineWorker()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
});
