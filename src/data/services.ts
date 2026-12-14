// Single source of truth for the three core priced packages. Services.tsx
// renders this list on the page; src/lib/schema.ts turns the same list into
// the JSON-LD `Service`/`Offer` nodes; ServiceDetail.tsx renders the
// per-service page. Change a price or description once, here.
import { slugify as slugifyBase } from "@/lib/slug";
import type { Faq } from "@/data/faqs";
import { EXTRA_SERVICES } from "@/data/extraServices";
import { CERAMIC_FAQS } from "@/data/ceramicContent";
import { BUSINESS } from "@/data/business";

// The full detail used to be called "Premium Full Detail". It was renamed, but
// the id — and therefore the URL (/services/premium-full-detail) and the
// schema @id — deliberately keeps the old slug (decided 2026-10-26).
const LEGACY_SLUGS: Record<string, string> = {
  "Full Detail": "Premium Full Detail",
  // Renamed from "Basic Exterior Wash"; the URL (/services/basic-exterior-wash) stays the same.
  "Ryde's Exterior Special": "Basic Exterior Wash",
};

const slugify = (title: string) => `service-${slugifyBase(LEGACY_SLUGS[title] ?? title)}`;

export type ServicePackage = {
  id: string;
  title: string;
  packageValue: string;
  serviceType: string;
  description: string;
  // Starting price in AUD, or null when the service is quoted per car (Ceramic Coating).
  price: number | null;
  features: string[];
  // Typical time on site — confirmed with the business (2026-10-26).
  duration: string;
  // Who this package suits — shown on the per-service detail page.
  bestFor: string;
  // Package-specific FAQs shown (and declared as FAQPage schema) on the
  // per-service detail page — distinct from the generic site-wide FAQS in
  // src/data/faqs.ts.
  faqs: Faq[];
  // Optional two-column breakdown of `features` for the per-service detail
  // page's Inclusions section — only worth showing for packages that combine
  // distinct categories of work (e.g. interior + exterior). Single-focus
  // packages (Ryde's Exterior Special) omit this and the
  // Inclusions section doesn't render at all for them.
  inclusionGroups?: { label: string; items: string[] }[];
  // Extra Services (src/data/extraServices.ts) commonly booked alongside this
  // package — shown next to the price card on the per-service detail page.
  recommendedExtras: (typeof EXTRA_SERVICES)[number]["label"][];
  // The name this service used to have (from LEGACY_SLUGS), declared as the schema `alternateName` so
  // search engines and AI assistants can match old mentions of it. Filled in automatically.
  formerName?: string;
  // Optional <title> / meta description for the service page, when the default
  // ("<title> in Ryde NSW | Ryde Car Detailing" and the generated description) would leave out the
  // words people search for. Keep the title under ~60 characters and the description under ~160.
  seoTitle?: string;
  seoDescription?: string;
};

const raw: Omit<ServicePackage, "id">[] = [
  {
    title: "Ryde's Exterior Special",
    packageValue: "basic",
    serviceType: "Mobile car wash",
    description: "A mobile exterior car wash, finished to a premium standard.",
    // The name doesn't say "car wash", so the page title does.
    seoTitle: "Mobile Car Wash in Ryde NSW | Ryde's Exterior Special",
    price: 150,
    duration: "45–90 minutes",
    bestFor: "Regular maintenance washes and cars that just need the outside refreshed.",
    features: [
      "Hand contact wash for a gentle, swirl-free clean",
      "Dirt, grime & brake-dust removal",
      "Clay bar treatment",
      "Wheel, rim & tyre cleanse, including inside the wheel barrels",
      "Streak-free exterior windows",
      "3 month ceramic sealant",
      "Quick-dry, spotless finish",
    ],
    recommendedExtras: ["Headlight Restoration", "Exterior Plastics Restoration", "Step 1 Paint Correction"],
    faqs: [
      {
        q: "How long does Ryde's Exterior Special take?",
        a: "Usually 45–90 minutes, depending on vehicle size and how dirty it is.",
      },
      {
        q: "Does it include the wheels and tyres?",
        a: "Yes. The wheels, rims and tyres are cleaned, including inside the wheel barrels, as part of every Ryde's Exterior Special.",
      },
      {
        q: "Do I need to supply water or power?",
        a: "Yes. We need access to a standard mains water supply and a power outlet close to the car. If that isn’t possible, contact us before booking.",
      },
    ],
  },
  {
    title: "Full Detail",
    packageValue: "premium",
    serviceType: "Mobile car detailing",
    description: "The complete inside-and-out transformation, done in one visit.",
    price: 249,
    duration: "2–3 hours",
    bestFor: "A full inside-and-out refresh — our most popular package for a like-new result.",
    features: [
      "Full interior deep clean",
      "Steam clean throughout the interior",
      "Complete exterior wash + wheel clean",
      "3 month ceramic sealant on the exterior",
      "Streak-free interior & exterior windows",
      "Interior scrub, stain removal & decontamination",
      "Tyre shine for a refined finish",
      "Full-vehicle vacuum throughout",
    ],
    inclusionGroups: [
      {
        label: "Interior",
        items: [
          "Full interior deep clean",
          "Steam clean throughout the interior",
          "Interior scrub, stain removal & decontamination",
          "Full-vehicle vacuum throughout",
          "Streak-free interior windows",
        ],
      },
      {
        label: "Exterior",
        items: [
          "Complete exterior wash + wheel clean",
          "3 month ceramic sealant on the exterior",
          "Tyre shine for a refined finish",
          "Streak-free exterior windows",
        ],
      },
    ],
    recommendedExtras: ["Engine Bay Clean", "Step 1 Paint Correction", "Ceramic Coating"],
    faqs: [
      {
        q: "What's included in the Full Detail?",
        a: "A full interior deep clean with a steam clean, a complete exterior wash with wheels, a 3 month ceramic sealant on the exterior, and tyre shine for a refined finish.",
      },
      {
        q: "How long does the Full Detail take?",
        a: "Around 2–3 hours for a complete inside-and-out transformation.",
      },
      {
        q: "Is Full Detail your most popular package?",
        a: "Yes — it's our signature, most-booked service for a full like-new result.",
      },
    ],
  },
  {
    title: "Ceramic Coating",
    packageValue: "ceramic",
    serviceType: "Mobile car detailing",
    description: "Elite paint protection with a superior gloss finish.",
    seoDescription:
      "Mobile ceramic coating in Ryde NSW with 3, 5, 7 or 10 year protection options. Quoted per car and applied at your home or workplace in about half a day.",
    price: null,
    duration: "Half a day",
    bestFor: "Owners who want long-term paint protection and a showroom-gloss finish that lasts.",
    features: [
      "Full paint clean and prep before the coating goes on",
      "Deep, mirror-like gloss",
      "Protects against UV and harsh chemicals",
      "Water beads up and rolls off the paint",
      "3, 5, 7 or 10 year protection options",
    ],
    inclusionGroups: [
      {
        label: "Preparation",
        items: ["Full paint clean", "Professional surface prep"],
      },
      {
        label: "Protection",
        items: [
          "Deep, mirror-like gloss",
          "Protects against UV and harsh chemicals",
          "Water beads up and rolls off the paint",
          "3, 5, 7 or 10 year protection options",
        ],
      },
    ],
    recommendedExtras: ["Step 1 Paint Correction", "Step 2 Paint Correction", "Headlight Restoration"],
    faqs: CERAMIC_FAQS,
  },
];

const withId = (s: Omit<ServicePackage, "id">): ServicePackage => ({
  id: slugify(s.title),
  formerName: LEGACY_SLUGS[s.title],
  ...s,
});

export const SERVICES: ServicePackage[] = raw.map(withId);

// Single-purpose restoration jobs. Shown in their own section on /services (same card as the
// core packages above), and each has its own detail page and booking option.
const restorationRaw: Omit<ServicePackage, "id">[] = [
  {
    title: "Headlight Restoration",
    packageValue: "headlight",
    serviceType: "Mobile headlight restoration",
    description: "Cloudy, yellowed headlights restored to a clear finish.",
    price: 100,
    duration: "1–2 hours",
    bestFor: "Cars with foggy, yellowed or oxidised headlight lenses.",
    features: [
      "Deep clean of both headlight lenses",
      "Sanding and polishing to remove haze and oxidation",
      "Clearer, brighter-looking lenses",
      "Protective finish applied once restored",
    ],
    recommendedExtras: ["Clay Bar Treatment", "Exterior Plastics Restoration", "Step 1 Paint Correction"],
    faqs: [
      {
        q: "How long does headlight restoration take?",
        a: "Usually 1–2 hours, depending on how cloudy or yellowed the lenses are.",
      },
      {
        q: "Can you fix cracked headlights or moisture inside the housing?",
        a: "No. Restoration improves cloudy, yellowed or oxidised lenses on the outside. It can't repair cracks or moisture inside the headlight.",
      },
      {
        q: "Do I need to supply water or power?",
        a: "Yes. We need access to a standard mains water supply and a power outlet close to the car. If that isn’t possible, contact us before booking.",
      },
    ],
  },
];

export const RESTORATION_SERVICES: ServicePackage[] = restorationRaw.map(withId);

// Every service that has its own detail page.
export const ALL_SERVICES: ServicePackage[] = [...SERVICES, ...RESTORATION_SERVICES];

// Every page/component that links to a service detail page derives the URL
// slug from `service.id` (which is prefixed "service-" for schema @id use) —
// this used to be a `(id) => id.replace(/^service-/, "")` redefined in 6
// different files. Now there's one function to import instead.
export const serviceSlug = (id: string) => id.replace(/^service-/, "");
export const serviceHref = (id: string) => `/services/${serviceSlug(id)}`;

/** "from $150", or "quoted per car" for services that have no fixed starting price. */
export const priceText = (s: ServicePackage) => (s.price == null ? "quoted per car" : `from $${s.price}`);

/** The service page's <title>. Used by the page itself and by the prerendered HTML, so they always match. */
export const servicePageTitle = (s: ServicePackage) => s.seoTitle ?? `${s.title} in Ryde NSW | ${BUSINESS.name}`;
