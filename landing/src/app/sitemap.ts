import type { MetadataRoute } from "next";

const siteUrl = "https://rhinover.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
    },
    // /onboarding is excluded because nginx.conf routes it to the frontend app.
  ];
}
