import type { MetadataRoute } from "next";

const siteUrl = "https://rhinover.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl },
    { url: `${siteUrl}/affordable-customizable-crm` },
    { url: `${siteUrl}/solutions/speed-to-lead` },
    { url: `${siteUrl}/about` },
    { url: `${siteUrl}/custom-crm` },
    { url: `${siteUrl}/solutions/recruitment-crm` },
    { url: `${siteUrl}/compare/rhinover-vs-hubspot` },
    // /onboarding is excluded because nginx.conf routes it to the frontend app.
  ];
}
