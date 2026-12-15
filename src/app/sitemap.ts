import type { MetadataRoute } from "next";
import { site } from "@/data/site";

const updated = new Date("2026-12-15");

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/my-paper", "/about", "/privacy", "/terms", "/settings"].map((path) => ({
    url: `${site.url}${path}`,
    lastModified: updated,
  }));
}
