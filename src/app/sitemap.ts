import type { MetadataRoute } from "next";

const SITE_URL = "https://aercrist.com";
const PAGES = ["", "/leak-detection", "/applications", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.8,
  }));
}
