import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { sites } from "./build/sites-vite-plugin.mjs";

export default defineConfig(async () => {
  const isGitHubPages = process.env.GITHUB_PAGES === "true";
  const cloudflarePlugin = isGitHubPages
    ? null
    : (await import("@cloudflare/vite-plugin")).cloudflare({
        config: {
          main: "./worker/index.js",
          compatibility_flags: ["nodejs_compat"],
        },
      });
  return {
    base: isGitHubPages ? "/mira-lin-soft-matter/" : "/",
    build: isGitHubPages ? { outDir: "dist-pages" } : undefined,
    optimizeDeps: {
      include: ["react", "react-dom/client"],
    },
    server: {
      host: "0.0.0.0",
      allowedHosts: ["terminal.local"],
      warmup: {
        clientFiles: ["./src/main.jsx"],
      },
    },
    plugins: [react(), ...(!isGitHubPages ? [sites(), cloudflarePlugin] : [])],
  };
});
