import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import portfolioAssetsPlugin from "./vite.portfolio-assets.js";

export default defineConfig({
  base: process.env.DEPLOY_BASE_PATH || "/",
  plugins: [react(), portfolioAssetsPlugin()],
  build: { sourcemap: false, target: "es2020" },
});
