import type { MetadataRoute } from "next";

const STATIC_PUBLIC_ROUTES = [
  "",
  "/program",
  "/produk",
  "/pre-order",
  "/donasi",
  "/sponsorship",
  "/event",
  "/layanan",
  "/transparansi",
  "/kontak",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/+$/, "");
  const lastModified = new Date();

  return STATIC_PUBLIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: route === "" || route === "/transparansi" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}