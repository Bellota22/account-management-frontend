import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const apiTarget =
    loadEnv(mode, ".", "API_PROXY_TARGET").API_PROXY_TARGET ??
    "http://localhost:3000";

  return {
    plugins: [react(), tailwind()],
    server: { proxy: { "/v1": apiTarget } },
    test: { environment: "jsdom" },
  };
});
