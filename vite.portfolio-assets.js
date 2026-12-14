import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { extname, relative, resolve, sep } from "node:path";

const publicDirectory = resolve(process.cwd(), "public");
const portfolioDirectory = resolve(process.cwd(), "public", "assets", "portfolio");
const mediaManifestPath = resolve(process.cwd(), "docs", "media-manifest.json");
const mediaManifestRoot = "public/assets/portfolio";
const externalMediaBase = process.env.VITE_PORTFOLIO_MEDIA_BASE_URL?.trim().replace(/\/+$/, "");
const staticRoutes = ["portfolio", "contact", "admin"];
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
const imageKitPathOverrides = new Map([
  [
    "motion-graphics/Creating_agency_motion_graphics_…_76781bbb_2K.jpg",
    "motion-graphics/Creating_agency_motion_graphics___76781bbb_2K.jpg",
  ],
  [
    "motion-graphics/Crystal_sphere_interacting_with_…_cf86f5a2_2K.jpg",
    "motion-graphics/Crystal_sphere_interacting_with___cf86f5a2_2K.jpg",
  ],
  [
    "motion-graphics/Light_bulb_transforming_into_scu…_06bb6143_2K.jpg",
    "motion-graphics/Light_bulb_transforming_into_scu__06bb6143_2K.jpg",
  ],
  [
    "motion-graphics/Metallic_objects_transforming_in…_f54cad10_2K.jpg",
    "motion-graphics/Metallic_objects_transforming_in__f54cad10_2K.jpg",
  ],
  [
    "motion-graphics/Metallic_silver_diamond_emerging…_ce8066d0_2K.jpg",
    "motion-graphics/Metallic_silver_diamond_emerging__ce8066d0_2K.jpg",
  ],
  [
    "motion-graphics/Perfume_bottle_photo_editing_tra…_e62c942f_2K.jpg",
    "motion-graphics/Perfume_bottle_photo_editing_tra__e62c942f_2K.jpg",
  ],
  [
    "motion-graphics/Video_screen_transforms_into_sma…_53b9f47c_2K.jpg",
    "motion-graphics/Video_screen_transforms_into_sma__53b9f47c_2K.jpg",
  ],
  [
    "logo-design/Transform_product_into_commercia…_8f3daa8e_2K.jpg",
    "logo-design/Transform_product_into_commercia__8f3daa8e_2K.jpg",
  ],
  [
    "logo-design/Transform_uploaded_image_into_ad…_221f18e1_2K.jpg",
    "logo-design/Transform_uploaded_image_into_ad__221f18e1_2K.jpg",
  ],
  [
    "logo-design/Transform_uploaded_image_into_ad…_ff6f5655_2K.jpg",
    "logo-design/Transform_uploaded_image_into_ad__ff6f5655_2K.jpg",
  ],
  [
    "logo-design/Transform_uploaded_product_adver…_e293706c_2K.jpg",
    "logo-design/Transform_uploaded_product_adver__e293706c_2K.jpg",
  ],
  [
    "photo-editing/3D_photo_frames_image_transforma…_b6fddbb0_2K (1).jpg",
    "photo-editing/3D_photo_frames_image_transforma__b6fddbb0_2K (1).jpg",
  ],
  [
    "photo-editing/Creating_agency_motion_graphics_…_76781bbb_2K.jpg",
    "photo-editing/Creating_agency_motion_graphics___76781bbb_2K.jpg",
  ],
  [
    "photo-editing/Crystal_sphere_interacting_with_…_cf86f5a2_2K.jpg",
    "photo-editing/Crystal_sphere_interacting_with___cf86f5a2_2K.jpg",
  ],
  [
    "photo-editing/Editing_interface_transforming_v…_421762bf_2K (1).jpg",
    "photo-editing/Editing_interface_transforming_v__421762bf_2K (1).jpg",
  ],
  [
    "photo-editing/Geometric_3D_brand_symbol_assemb…_23482047.jpg",
    "photo-editing/Geometric_3D_brand_symbol_assemb__23482047.jpg",
  ],
  [
    "photo-editing/Geometric_shapes_assembling_bran…_30523f77_2K (1).jpg",
    "photo-editing/Geometric_shapes_assembling_bran__30523f77_2K (1).jpg",
  ],
  [
    "photo-editing/Light_bulb_transforming_into_scu…_06bb6143_2K.jpg",
    "photo-editing/Light_bulb_transforming_into_scu__06bb6143_2K.jpg",
  ],
  [
    "photo-editing/Metallic_objects_transforming_in…_f54cad10_2K.jpg",
    "photo-editing/Metallic_objects_transforming_in__f54cad10_2K.jpg",
  ],
  [
    "photo-editing/Metallic_silver_diamond_emerging…_ce8066d0_2K.jpg",
    "photo-editing/Metallic_silver_diamond_emerging__ce8066d0_2K.jpg",
  ],
  [
    "photo-editing/Perfume_bottle_photo_editing_tra…_e62c942f_2K.jpg",
    "photo-editing/Perfume_bottle_photo_editing_tra__e62c942f_2K.jpg",
  ],
  [
    "photo-editing/Transform_product_into_commercia…_8f3daa8e_2K.jpg",
    "photo-editing/Transform_product_into_commercia__8f3daa8e_2K.jpg",
  ],
  [
    "product-advertisements/Transform_image_into_commercial_…_39b207e0_2K.jpg",
    "product-advertisements/Transform_image_into_commercial___39b207e0_2K.jpg",
  ],
  [
    "product-advertisements/Transform_product_image_into_adv…_dba6fe5a_2K.jpg",
    "product-advertisements/Transform_product_image_into_adv__dba6fe5a_2K.jpg",
  ],
  [
    "product-advertisements/Transform_product_image_into_adv…_f52c00d2_2K.jpg",
    "product-advertisements/Transform_product_image_into_adv__f52c00d2_2K.jpg",
  ],
  [
    "product-advertisements/Transform_product_into_commercia…_12340ab5_2K.jpg",
    "product-advertisements/Transform_product_into_commercia__12340ab5_2K.jpg",
  ],
  [
    "product-advertisements/Transform_product_into_commercia…_2ae4e8e0_2K.jpg",
    "product-advertisements/Transform_product_into_commercia__2ae4e8e0_2K.jpg",
  ],
  [
    "product-advertisements/Transform_product_into_commercia…_ebd74e95_2K.jpg",
    "product-advertisements/Transform_product_into_commercia__ebd74e95_2K.jpg",
  ],
  [
    "product-advertisements/Transform_uploaded_commercial_ad…_18ac1a7a_2K.jpg",
    "product-advertisements/Transform_uploaded_commercial_ad__18ac1a7a_2K.jpg",
  ],
  [
    "product-advertisements/Transform_uploaded_image_into_ad…_39c2c82c_2K.jpg",
    "product-advertisements/Transform_uploaded_image_into_ad__39c2c82c_2K.jpg",
  ],
  [
    "product-advertisements/Transform_uploaded_image_into_ad…_49557903_2K.jpg",
    "product-advertisements/Transform_uploaded_image_into_ad__49557903_2K.jpg",
  ],
  [
    "product-advertisements/Transform_uploaded_image_into_ad…_ee4df654_2K.jpg",
    "product-advertisements/Transform_uploaded_image_into_ad__ee4df654_2K.jpg",
  ],
  [
    "product-advertisements/Transform_uploaded_product_image…_4a5cc2b0_2K.jpg",
    "product-advertisements/Transform_uploaded_product_image__4a5cc2b0_2K.jpg",
  ],
  [
    "product-advertisements/Transform_uploaded_product_image…_578f800f_2K.jpg",
    "product-advertisements/Transform_uploaded_product_image__578f800f_2K.jpg",
  ],
  [
    "product-advertisements/Transform_uploaded_product_image…_91e5992b_2K.jpg",
    "product-advertisements/Transform_uploaded_product_image__91e5992b_2K.jpg",
  ],
]);
const virtualModuleId = "virtual:portfolio-assets";
const resolvedVirtualModuleId = `\0${virtualModuleId}`;

function listPublicFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const filePath = resolve(directory, entry.name);
    if (entry.isDirectory()) return listPublicFiles(filePath);
    return entry.isFile() && entry.name !== ".gitkeep" ? [filePath] : [];
  });
}

function discoverPortfolioAssets() {
  const basePath = process.env.DEPLOY_BASE_PATH || "/";
  const normalizedBasePath = basePath.endsWith("/") ? basePath : `${basePath}/`;
  const manifest = JSON.parse(readFileSync(mediaManifestPath, "utf8"));
  if (
    manifest.root !== mediaManifestRoot ||
    !Array.isArray(manifest.files) ||
    manifest.file_count !== manifest.files.length
  ) {
    throw new Error(`Invalid portfolio media manifest: ${mediaManifestPath}`);
  }

  const categoryOrder = new Map(portfolioCategories.map((category, index) => [category, index]));
  const ids = new Set();
  const assets = [];
  for (const { path: manifestPath } of manifest.files) {
    const manifestPrefix = `${mediaManifestRoot}/`;
    if (typeof manifestPath !== "string" || !manifestPath.startsWith(manifestPrefix)) {
      throw new Error(`Invalid portfolio media path in manifest: ${manifestPath}`);
    }

    const relativePath = manifestPath.slice(manifestPrefix.length).split("\\").join("/");
    const pathSegments = relativePath.split("/");
    const category = pathSegments[0];
    if (
      !relativePath ||
      pathSegments.some((segment) => !segment || segment === "." || segment === "..") ||
      !categoryOrder.has(category)
    ) {
      throw new Error(`Invalid portfolio media path in manifest: ${manifestPath}`);
    }
    if (ids.has(relativePath)) {
      throw new Error(`Duplicate portfolio media path in manifest: ${manifestPath}`);
    }
    ids.add(relativePath);

    const extension = extname(relativePath).toLowerCase();
    const media_type = imageExtensions.has(extension)
      ? "image"
      : videoExtensions.has(extension)
        ? "video"
        : documentExtensions.has(extension)
          ? "document"
          : null;
    if (!media_type) {
      throw new Error(`Unsupported portfolio media type in manifest: ${manifestPath}`);
    }
    if (category === "video-editing" || media_type === "video") continue;

    const imageKitRelativePath = imageKitPathOverrides.get(relativePath) || relativePath;
    const encodedPath = (externalMediaBase ? imageKitRelativePath : relativePath)
      .split("/")
      .map(encodeURIComponent)
      .join("/");
    assets.push({
      id: relativePath,
      category,
      media_url: externalMediaBase
        ? `${externalMediaBase}/portfolio/${encodedPath}`
        : `${normalizedBasePath}assets/portfolio/${encodedPath}`,
      media_type,
      relativePath,
    });
  }

  assets.sort((a, b) =>
    categoryOrder.get(a.category) - categoryOrder.get(b.category) ||
    a.relativePath.localeCompare(b.relativePath),
  );

  return assets.map(({ relativePath, ...asset }) => asset);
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
    generateBundle() {
      if (!externalMediaBase) return;

      for (const filePath of listPublicFiles(publicDirectory)) {
        const fileName = relative(publicDirectory, filePath).split(sep).join("/");
        if (fileName.startsWith("assets/portfolio/")) continue;
        this.emitFile({ type: "asset", fileName, source: readFileSync(filePath) });
      }
    },
    writeBundle(outputOptions) {
      const outputDirectory = resolve(process.cwd(), outputOptions.dir || "dist");
      const indexHtml = readFileSync(resolve(outputDirectory, "index.html"));

      for (const route of staticRoutes) {
        const routeDirectory = resolve(outputDirectory, route);
        mkdirSync(routeDirectory, { recursive: true });
        writeFileSync(resolve(routeDirectory, "index.html"), indexHtml);
      }
    },
    configureServer(server) {
      server.watcher.add(portfolioDirectory);
      server.watcher.add(mediaManifestPath);
    },
    handleHotUpdate({ file, server }) {
      const watchedPath = `${portfolioDirectory}${sep}`.toLowerCase();
      const changedPath = resolve(file).toLowerCase();
      if (
        !changedPath.startsWith(watchedPath) &&
        changedPath !== mediaManifestPath.toLowerCase()
      ) {
        return;
      }

      const module = server.moduleGraph.getModuleById(resolvedVirtualModuleId);
      if (module) {
        server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: "full-reload" });
      }
    },
  };
}
