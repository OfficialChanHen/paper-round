import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Paper Round",
    short_name: "Paper Round",
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#f2f4f7",
    theme_color: "#13203a",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
