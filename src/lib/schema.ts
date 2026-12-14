// Builds the schema.org JSON-LD graph FROM the same data modules the visible
// page content is rendered from (src/data/*). Previously this graph was a
// second, hand-maintained copy hardcoded as a <script> block in index.html —
// editing a price, FAQ answer or suburb meant remembering to change it in two
// places, and they drifted apart. Now there is exactly one place to edit each
// fact; this file just re-shapes it into schema.org form.
import { BUSINESS, AREA_SERVED, GREEN_ZONE_SUBURBS, RED_ZONE_EXAMPLES, GOOGLE_REVIEWS, SITE_URL } from "@/data/business";
import { ALL_SERVICES, serviceHref, type ServicePackage } from "@/data/services";
import { EXTRA_SERVICES } from "@/data/extraServices";
import { FAQS, type Faq } from "@/data/faqs";
import { TESTIMONIALS } from "@/data/testimonials";
import type { Suburb } from "@/data/suburbs";
import type { Guide } from "@/data/guides";

export type Crumb = { name: string; url: string };

const breadcrumbNode = (items: Crumb[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: `${SITE_URL}${item.url}`,
  })),
});

// Suburb pages plus every suburb named in the service-area zones (shown in
// the "What areas do you service?" FAQ).
const areaServedNodes = [...new Set<string>([...AREA_SERVED, ...GREEN_ZONE_SUBURBS, ...RED_ZONE_EXAMPLES])].map(
  (name) => ({ "@type": "City", name }),
);

// Only reviews sourced verbatim from Google Maps are declared as Review
// structured data — declaring the placeholder testimonials too would be
// structured data that can't be verified against the visible source.
const googleTestimonials = TESTIMONIALS.filter((t) => t.source === "google");

const reviewNodes = () =>
  googleTestimonials.map((t) => ({
    "@type": "Review",
    author: { "@type": "Person", name: t.name },
    reviewBody: t.quote,
    reviewRating: { "@type": "Rating", ratingValue: 5, bestRating: 5 },
  }));

const websiteNode = () => ({
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: BUSINESS.name,
  inLanguage: "en-AU",
});

// Who the business is: declared on every page, so a crawler or AI assistant
// reading any single page (not just the homepage) gets the name, phone,
// hours and service area. Search engines don't follow an @id to another page.
const businessIdentityNode = () => ({
  "@type": "AutoWash",
  "@id": `${SITE_URL}/#localbusiness`,
  name: BUSINESS.name,
  description: BUSINESS.description,
  url: `${SITE_URL}/`,
  telephone: BUSINESS.phoneE164,
  // Who runs it: the sole trader and ABN shown in the footer of every page.
  founder: { "@type": "Person", name: BUSINESS.ownerName },
  taxID: BUSINESS.abn,
  priceRange: "$$",
  image: BUSINESS.ogImageUrl,
  logo: BUSINESS.logoUrl,
  hasMap: BUSINESS.googleMapsUrl,
  sameAs: [BUSINESS.googleMapsUrl],
  openingHours: BUSINESS.openingHours,
  address: {
    "@type": "PostalAddress",
    ...BUSINESS.address,
  },
  geo: {
    "@type": "GeoCoordinates",
    ...BUSINESS.geo,
  },
  areaServed: areaServedNodes,
});

// Price fields for a service's Offer. Quoted services (Ceramic Coating) have no fixed price, so they declare
// neither a price nor a currency: a currency on its own means nothing and validators flag it.
const priceFields = (s: ServicePackage) =>
  s.price == null ? {} : { priceCurrency: "AUD", price: String(s.price) };

// A service's old name (e.g. Basic Exterior Wash), so old mentions still match the same service.
const alternateNameField = (s: ServicePackage) => (s.formerName ? { alternateName: s.formerName } : {});

// Homepage version: adds the rating, reviews and price list shown on that page.
const localBusinessNode = () => ({
  ...businessIdentityNode(),
  keywords: BUSINESS.keywords,
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: GOOGLE_REVIEWS.rating,
    reviewCount: GOOGLE_REVIEWS.count,
  },
  review: reviewNodes(),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Car Detailing Services",
    itemListElement: ALL_SERVICES.map((s) => ({
      "@type": "Offer",
      name: s.title,
      description: s.description,
      ...priceFields(s),
      url: `${SITE_URL}${serviceHref(s.id)}`,
    })),
  },
});

// Every priced service with its own page (packages + Headlight Restoration).
const coreServiceNodes = () =>
  ALL_SERVICES.map((s) => ({
    "@type": "Service",
    "@id": `${SITE_URL}/#${s.id}`,
    name: s.title,
    ...alternateNameField(s),
    serviceType: s.serviceType,
    provider: { "@id": `${SITE_URL}/#localbusiness` },
    areaServed: areaServedNodes,
    offers: {
      "@type": "Offer",
      ...priceFields(s),
      url: `${SITE_URL}${serviceHref(s.id)}`,
    },
  }));

// Add-ons that are also a priced service with its own page (Ceramic Coating,
// Headlight Restoration) are skipped here: they're already declared above,
// with their price, and the same @id must not appear twice with different facts.
const extraServiceNodes = () =>
  EXTRA_SERVICES.filter((extra) => !ALL_SERVICES.some((s) => s.title === extra.label)).map((extra) => ({
    "@type": "Service",
    "@id": `${SITE_URL}/#${extra.id}`,
    name: extra.label,
    serviceType: "Mobile car detailing add-on",
    provider: { "@id": `${SITE_URL}/#localbusiness` },
    areaServed: areaServedNodes,
  }));

const webPageNode = (url: string, name: string) => ({
  "@type": "WebPage",
  "@id": `${SITE_URL}${url}#webpage`,
  url: `${SITE_URL}${url}`,
  name,
  inLanguage: "en-AU",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: { "@id": `${SITE_URL}/#localbusiness` },
});

const faqPageNode = (faqs: Faq[] = FAQS, id = `${SITE_URL}/#faq`) => ({
  "@type": "FAQPage",
  "@id": id,
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
});

/** Full graph for the homepage: business, services, FAQ — everything that's actually on that page. */
export const buildHomepageSchema = (pageTitle: string) => ({
  "@context": "https://schema.org",
  "@graph": [
    websiteNode(),
    localBusinessNode(),
    ...coreServiceNodes(),
    webPageNode("/", pageTitle),
    faqPageNode(),
    ...extraServiceNodes(),
  ],
});

/**
 * Graph for secondary pages — the website and business identity (same @ids
 * as the homepage) plus a WebPage node, without re-declaring markup for
 * content that isn't on that page
 * (declaring FAQPage/Service on a page with no FAQs or services visible would
 * itself be a structured-data mismatch). Pass `options.services`/`options.faq`
 * when the page actually renders those sections (e.g. /services).
 */
export const buildPageSchema = (
  url: string,
  pageTitle: string,
  breadcrumbs?: Crumb[],
  options?: { services?: boolean; faq?: boolean },
) => ({
  "@context": "https://schema.org",
  "@graph": [
    websiteNode(),
    businessIdentityNode(),
    webPageNode(url, pageTitle),
    ...(breadcrumbs ? [breadcrumbNode(breadcrumbs)] : []),
    ...(options?.services ? coreServiceNodes() : []),
    ...(options?.faq ? [faqPageNode()] : []),
  ],
});

/** Per-service detail page (/services/:slug) — reuses the same Service node shape as the homepage. */
export const buildServicePageSchema = (service: ServicePackage, url: string, pageTitle: string, breadcrumbs: Crumb[]) => ({
  "@context": "https://schema.org",
  "@graph": [
    websiteNode(),
    businessIdentityNode(),
    webPageNode(url, pageTitle),
    {
      "@type": "Service",
      "@id": `${SITE_URL}/#${service.id}`,
      name: service.title,
      ...alternateNameField(service),
      serviceType: service.serviceType,
      description: service.description,
      provider: { "@id": `${SITE_URL}/#localbusiness` },
      areaServed: areaServedNodes,
      offers: {
        "@type": "Offer",
        ...priceFields(service),
        url: `${SITE_URL}${url}`,
      },
    },
    breadcrumbNode(breadcrumbs),
    faqPageNode(service.faqs, `${SITE_URL}${url}#faq`),
  ],
});

/** Per-suburb detail page (/areas/:slug). */
export const buildSuburbPageSchema = (suburb: Suburb, url: string, pageTitle: string, breadcrumbs: Crumb[]) => ({
  "@context": "https://schema.org",
  "@graph": [
    websiteNode(),
    businessIdentityNode(),
    webPageNode(url, pageTitle),
    {
      "@type": "Service",
      "@id": `${SITE_URL}${url}#service`,
      name: `Mobile Car Detailing in ${suburb.name}`,
      serviceType: "Mobile car detailing",
      provider: { "@id": `${SITE_URL}/#localbusiness` },
      areaServed: { "@type": "City", name: suburb.name },
    },
    breadcrumbNode(breadcrumbs),
  ],
});

/** Per-guide article page (/guides/:slug). */
export const buildGuidePageSchema = (guide: Guide, url: string, pageTitle: string, breadcrumbs: Crumb[]) => ({
  "@context": "https://schema.org",
  "@graph": [
    websiteNode(),
    businessIdentityNode(),
    webPageNode(url, pageTitle),
    {
      "@type": "Article",
      "@id": `${SITE_URL}${url}#article`,
      headline: guide.title,
      description: guide.excerpt,
      datePublished: guide.published,
      dateModified: guide.updated,
      image: BUSINESS.ogImageUrl,
      author: { "@id": `${SITE_URL}/#localbusiness` },
      publisher: { "@id": `${SITE_URL}/#localbusiness` },
      mainEntityOfPage: { "@id": `${SITE_URL}${url}#webpage` },
    },
    breadcrumbNode(breadcrumbs),
  ],
});
