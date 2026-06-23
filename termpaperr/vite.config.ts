import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,
    proxy: {
      "/auth": "http://localhost:3000",
      "/books": "http://localhost:3000",
      "/me": "http://localhost:3000",
      "/registrations": "http://localhost:3000",
      "/uploads": "http://localhost:3000",
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
    globals: true,
  },
});
