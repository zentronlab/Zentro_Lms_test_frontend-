import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// React + Vite. The API is a separate server (VITE_API_BASE_URL, default http://localhost:5000/api).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173 },
  build: {
    outDir: "dist",
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        // keep the big libraries out of the main bundle (loaded only by pages that use them)
        manualChunks: { react: ["react", "react-dom", "react-router-dom"], chart: ["chart.js"] },
      },
    },
  },
});
