import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  base: process.env.SITES_DEMO === "true" ? "/demo/" : process.env.GITHUB_PAGES === "true" ? "/fluent-ai/" : "/",
  server: {
    host: "::",
    allowedHosts: process.env.VITE_PREVIEW_ALLOWED_HOST ? [process.env.VITE_PREVIEW_ALLOWED_HOST] : [],
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
