import { readdirSync } from "node:fs";
import { extname, relative, resolve, sep } from "node:path";

const portfolioDirectory = resolve(process.cwd(), "public", "assets", "portfolio");
const portfolioCategories = [
  "video-editing",
  "photo-editing",
  "logo-design",
  "motion-graphics",
  "product-advertisements",
  "data-entry",
];
const imageExtensions = new Set([".avif", ".bmp", ".gif", ".jpeg", ".jpg", ".png", ".svg", ".webp"]);
const videoExtensions = new Set([".m4v", ".mov", ".mp4", ".ogv", ".webm"]);
const documentExtensions = new Set([".pdf"]);
const virtualModuleId = "virtual:portfolio-assets";
const resolvedVirtualModuleId = `\0${virtualModuleId}`;

function discoverPortfolioAssets() {
  const assets = [];
  const basePath = process.env.DEPLOY_BASE_PATH || "/";
  const normalizedBasePath = basePath.endsWith("/") ? basePath : `${basePath}/`;
  const externalMediaBase = process.env.VITE_PORTFOLIO_MEDIA_BASE_URL?.trim().replace(/\/+$/, "");

  function collectFiles(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const filePath = resolve(directory, entry.name);
      if (entry.isDirectory()) {
        collectFiles(filePath);
        continue;
      }
      if (!entry.isFile()) continue;

      const extension = extname(entry.name).toLowerCase();
      const media_type = imageExtensions.has(extension)
        ? "image"
        : videoExtensions.has(extension)
          ? "video"
          : documentExtensions.has(extension)
            ? "document"
          : null;
      if (!media_type) continue;

      const relativePath = relative(portfolioDirectory, filePath).split(sep).join("/");
      const encodedPath = relativePath.split("/").map(encodeURIComponent).join("/");
      assets.push({
        id: relativePath,
        category: relativePath.split("/")[0],
        media_url: externalMediaBase
          ? `${externalMediaBase}/${encodedPath}`
          : `${normalizedBasePath}assets/portfolio/${encodedPath}`,
        media_type,
        relativePath,
      });
    }
  }

  for (const category of portfolioCategories) {
    collectFiles(resolve(portfolioDirectory, category));
  }

  const posters = new Map(
    assets
      .filter((asset) => asset.media_type === "image")
      .map((asset) => [asset.relativePath.replace(/\.[^.]+$/, "").toLowerCase(), asset.media_url]),
  );

  return assets.map(({ relativePath, ...asset }) => {
    const poster = posters.get(relativePath.replace(/\.[^.]+$/, "").toLowerCase());
    return poster && asset.media_type === "video" ? { ...asset, poster } : asset;
  });
}

export default function portfolioAssetsPlugin() {
  return {
    name: "portfolio-assets",
    resolveId(id) {
      return id === virtualModuleId ? resolvedVirtualModuleId : undefined;
    },
    load(id) {
      if (id !== resolvedVirtualModuleId) return undefined;
      return `export default ${JSON.stringify(discoverPortfolioAssets())}`;
    },
    configureServer(server) {
      server.watcher.add(portfolioDirectory);
    },
    handleHotUpdate({ file, server }) {
      const watchedPath = `${portfolioDirectory}${sep}`.toLowerCase();
      if (!resolve(file).toLowerCase().startsWith(watchedPath)) return;

      const module = server.moduleGraph.getModuleById(resolvedVirtualModuleId);
      if (module) {
        server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: "full-reload" });
      }
    },
  };
}
