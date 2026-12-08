import type { MetadataRoute } from "next"
import { Config } from "@/config"

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/editor",
    name: `${Config.title} - ${Config.tagLine}`,
    short_name: Config.title,
    description: Config.description,
    start_url: "/editor",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait-primary",
    theme_color: "#fafafa",
    background_color: "#fafafa",
    categories: ["productivity", "developer", "education"],
    lang: "en",
    dir: "ltr",

    icons: [
      {
        src: "/favicon-16x16.png",
        sizes: "16x16",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/maskable-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/logo.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
    ],
    screenshots: [
      {
        src: Config.ogImage.url,
        sizes: `${Config.ogImage.width}x${Config.ogImage.height}`,
        type: "image/png",
        form_factor: "wide",
      },
    ],
    shortcuts: [
      {
        name: "Open editor",
        short_name: "Editor",
        description: "Open the graph editor",
        url: "/editor",
        icons: [
          {
            src: "/android-chrome-192x192.png",
            sizes: "192x192",
          },
        ],
      },
      {
        name: "Home",
        short_name: "Home",
        description: "Modes, features and an example graph",
        url: "/",
        icons: [
          {
            src: "/android-chrome-192x192.png",
            sizes: "192x192",
          },
        ],
      },
    ],
    related_applications: [],
    prefer_related_applications: false,
  }
}
