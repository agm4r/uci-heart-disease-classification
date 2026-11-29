import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Data dashboard dibaca dari ../05-output/dashboard-data.json (hasil notebook),
// jadi server dev perlu diizinkan membaca folder di atas 07-dashboard.
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { fs: { allow: [".."] } },
  build: { chunkSizeWarningLimit: 1000 },
});
