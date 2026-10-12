import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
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
        ],
      },
      {
        userAgent: "OAI-SearchBot",
        allow: "/",
        disallow: [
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
        ],
      },
    ],
    sitemap: "https://rhinover.com/sitemap.xml",
  };
}
