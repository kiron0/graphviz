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
    theme_color: "#ffffff",
    background_color: "#ffffff",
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
        purpose: "maskable",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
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
        src: Config.ogImage,
        sizes: "1200x630",
        type: "image/png",
        form_factor: "wide",
      },
    ],
    shortcuts: [
      {
        name: "Open Editor",
        short_name: "Editor",
        description: "Launch the interactive graph editor workspace.",
        url: "/editor",
        icons: [
          {
            src: "/favicon-32x32.png",
            sizes: "32x32",
          },
        ],
      },
      {
        name: "Home",
        short_name: "Home",
        description:
          "View the GraphViz project overview and feature highlights.",
        url: "/",
        icons: [
          {
            src: "/favicon-32x32.png",
            sizes: "32x32",
          },
        ],
      },
    ],
    related_applications: [],
    prefer_related_applications: false,
  }
}
