import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import portfolioAssetsPlugin from "./vite.portfolio-assets.js";

export default defineConfig(({ command }) => {
  const usesExternalPortfolioMedia = Boolean(process.env.VITE_PORTFOLIO_MEDIA_BASE_URL?.trim());

  return {
    base: process.env.DEPLOY_BASE_PATH || "/",
    publicDir: command === "build" && usesExternalPortfolioMedia ? false : "public",
    plugins: [react(), portfolioAssetsPlugin()],
    build: { sourcemap: false, target: "es2020" },
  };
});
