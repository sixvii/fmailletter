import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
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
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;

          if (id.includes("react") || id.includes("scheduler") || id.includes("react-router")) {
            return "react-core";
          }

          if (id.includes("framer-motion") || id.includes("lucide-react")) {
            return "ui-motion-icons";
          }

          if (id.includes("@radix-ui") || id.includes("cmdk") || id.includes("vaul")) {
            return "ui-radix";
          }

          if (id.includes("recharts") || id.includes("embla-carousel") || id.includes("react-day-picker")) {
            return "ui-widgets";
          }

          if (id.includes("@tanstack") || id.includes("zod") || id.includes("react-hook-form")) {
            return "data-form";
          }
        },
      },
    },
  },
}));
