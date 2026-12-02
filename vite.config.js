import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  return {
    base: env.VITE_BASE_PATH || "/",
    build: { outDir: "dist/client" },
    server: {
      allowedHosts: ["terminal.local"],
      proxy: {
        "/api": { target: "http://127.0.0.1:3001", changeOrigin: false },
        "/media": { target: "http://127.0.0.1:3001", changeOrigin: false },
      },
    },
  };
});
