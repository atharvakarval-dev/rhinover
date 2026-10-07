import type { Metadata } from "next";
import { BRAND, SITE_URL } from "./site";

type PageSeo = {
  /** Title without the brand suffix; the root layout template appends "| Rhinover". */
  title: string;
  description: string;
  /** Path beginning with "/", used for the canonical and og:url. */
  path: string;
  /** Use the title verbatim (no template), e.g. for the homepage. */
  absoluteTitle?: boolean;
};

/**
 * Builds complete per-page metadata. Always set a canonical per page: the root
 * layout must not define one, otherwise every route inherits "/".
 */
export function pageMetadata({ title, description, path, absoluteTitle }: PageSeo): Metadata {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  const fullTitle = absoluteTitle ? title : `${title} | ${BRAND}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url,
      siteName: BRAND,
      locale: "en_US",
      title: fullTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}

type Crumb = { name: string; path: string };

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.path === "/" ? SITE_URL : `${SITE_URL}${crumb.path}`,
    })),
  };
}

export function faqJsonLd(items: ReadonlyArray<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}
