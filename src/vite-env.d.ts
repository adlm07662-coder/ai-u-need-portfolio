/// <reference types="vite/client" />

declare module "virtual:portfolio-assets" {
  type PortfolioAsset = {
    id: string;
    category: string;
    media_url: string;
    media_type: "image" | "video" | "document";
    poster?: string;
  };

  const assets: PortfolioAsset[];
  export default assets;
}
