import type { MetadataRoute } from "next";

const privateRoutes = [
  "/dashboard",
  "/deals",
  "/contacts",
  "/companies",
  "/pipelines",
  "/tasks",
  "/settings",
  "/nurture-queue",
  "/users",
  "/notes",
  "/playground",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/api/",
  "/_frontend/",
];

const aiBots = [
  "*",
  "OAI-SearchBot",
  "GPTBot",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-Web",
  "Google-Extended",
  "Bingbot",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: aiBots.map((userAgent) => ({
      userAgent,
      allow: "/",
      disallow: privateRoutes,
    })),
    sitemap: "https://rhinover.com/sitemap.xml",
  };
}
