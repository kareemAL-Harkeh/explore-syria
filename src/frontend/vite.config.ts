/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // Split big third-party libraries so the first page load only downloads what it needs.
        manualChunks: {
          react: ["react", "react-dom", "wouter", "@tanstack/react-query"],
          maps: ["leaflet", "react-leaflet"],
          motion: ["framer-motion", "gsap", "@gsap/react"],
        },
      },
    },
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
    proxy: {
      // Must match the API port in launchSettings.json and the npm scripts (5269).
      "/api": {
        target: "http://localhost:5269",
        changeOrigin: true,
        secure: false,
      },
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
