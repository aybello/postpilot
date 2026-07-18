import { defineConfig, type Plugin, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";
import { storageProxyHandler } from "./server/storageProxy";

function vitePluginStorageProxy(): Plugin {
  return {
    name: "manus-storage-proxy",
    configureServer(server: ViteDevServer) {
      server.middlewares.use("/manus-storage", storageProxyHandler);
    },
  };
}

export default defineConfig({
  plugins: [react(), vitePluginStorageProxy()],
  server: {
    port: 5173,
    proxy: { "/api": "http://localhost:8787" },
  },
  build: {
    outDir: "dist/public",
  },
});
