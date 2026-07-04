import { MetadataRoute } from "next"

// PWA manifest for the Puzzles mobile web app. Served at /manifest.webmanifest.
// Monochrome brand: near-black ink chrome (#141414) on warm paper background.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Puzzles — Thời trang",
    short_name: "Puzzles",
    description:
      "Puzzles — thời trang nam nữ. Mua sắm áo phông, hoodie, sơ mi chính hãng.",
    lang: "vi",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#faf8f4",
    theme_color: "#141414",
    categories: ["shopping", "lifestyle"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  }
}
