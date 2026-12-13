import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, Clock, Users } from "lucide-react";
import { serviceHref, type ServicePackage } from "@/data/services";
import basicImage from "@/assets/exterior-foam.webp";
import fullImage from "@/assets/interiorImage-4.webp";
import ceramicImage from "@/assets/ceramic-garage.webp";
import headlightImage from "@/assets/headlight-before-after.webp";

// Real job photos for each package, keyed by packageValue.
const PHOTOS: Record<string, { src: string; alt: string }> = {
  basic: { src: basicImage, alt: "BMW covered in thick foam during a hand wash" },
  premium: { src: fullImage, alt: "Freshly detailed Porsche Macan interior with cleaned seats and floor mats" },
  headlight: { src: headlightImage, alt: "Headlight before and after restoration: yellowed and cloudy above, clear below" },
  ceramic: { src: ceramicImage, alt: "White Porsche Macan with a deep gloss finish in a detailing garage" },
};

export type ServiceCardVariant = "compact" | "detailed";

// One service package card. Used by ServiceCardGrid, which is itself reused
// by both the homepage "Our Services" section and the /services page's
// "What each service covers" section — same card, same data, two contexts.
// The most popular package is inverted (dark card) so it reads as the
// recommended option without a badge gimmick.
const ServiceCard = ({
  service,
  variant = "compact",
}: {
  service: ServicePackage;
  variant?: ServiceCardVariant;
  index?: number;
}) => {
  const isPopular = service.title === "Full Detail";
  const detailed = variant === "detailed";
  const titleId = `${service.id}-title`;
  const href = serviceHref(service.id);

  return (
    <article id={service.id} aria-labelledby={titleId} className="h-full scroll-mt-28">
      <div
        className={`relative flex h-full flex-col rounded-xl p-7 transition-colors duration-200 lg:p-8 ${
          isPopular
            ? "border-white/25 bg-[hsl(214_45%_13%/0.95)] text-white"
            : "border-border bg-panel/90 text-card-foreground hover:border-white/40"
        }`}
      >
        {/* Sits on the card's top edge, half above and half below it. Solid so
            the edge doesn't show through. */}
        {isPopular && (
          <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary-foreground">
            Most popular
          </span>
        )}
        {PHOTOS[service.packageValue] && (
          <img
            src={PHOTOS[service.packageValue].src}
            alt={PHOTOS[service.packageValue].alt}
            className="mb-6 aspect-[4/3] w-full rounded-lg object-cover object-[50%_60%]"
            loading="lazy"
            decoding="async"
          />
        )}
        <h3 id={titleId} className="text-xl font-semibold leading-snug">
          <Link to={href} className="underline-offset-4 hover:underline">
            {service.title}
          </Link>
        </h3>

        <p className={`mt-4 min-h-[3.5rem] text-base leading-relaxed ${isPopular ? "text-white/70" : "text-muted-foreground"}`}>
          {service.description}
        </p>

        {detailed && (
          <div className={`mt-4 flex flex-col gap-1.5 text-xs ${isPopular ? "text-white/70" : "text-muted-foreground"}`}>
            <span className="flex items-start gap-1.5">
              <Users className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {service.bestFor}
            </span>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            {service.price == null ? (
              <>
                <p className="text-4xl font-bold leading-none tracking-tight">Quoted</p>
                <p className={`mt-2 text-sm ${isPopular ? "text-white/60" : "text-muted-foreground"}`}>per car</p>
              </>
            ) : (
              <>
                <p className="flex items-baseline gap-2">
                  <span className={`text-base ${isPopular ? "text-white/70" : "text-muted-foreground"}`}>From</span>{" "}
                  <span className="text-6xl font-bold leading-none tracking-tight">${service.price}</span>
                </p>
                <p className={`mt-2 text-sm ${isPopular ? "text-white/60" : "text-muted-foreground"}`}>per service</p>
              </>
            )}
          </div>
          <span className="mb-1 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white">
            <Clock className="h-3.5 w-3.5" />
            {service.duration}
          </span>
        </div>

        <Button size="lg" className="mt-6 h-12 w-full text-base" asChild>
          <Link to={`/book?package=${service.packageValue}`}>{service.price == null ? "Get a quote" : "Book now"}</Link>
        </Button>

        <ul className={`mt-8 flex-1 space-y-4 border-t pt-8 ${isPopular ? "border-white/20" : "border-border"}`}>
          {service.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5">
              <Check className="mt-1 h-5 w-5 shrink-0 text-white" />
              <span className={`text-base leading-snug ${isPopular ? "text-white/90" : "text-foreground"}`}>{feature}</span>
            </li>
          ))}
        </ul>

        <Link
          to={href}
          className={`mt-8 text-center text-sm font-medium ${isPopular ? "text-white/80 hover:text-white" : "text-primary"}`}
        >
          View details<span className="sr-only"> about {service.title}</span>
        </Link>
      </div>
    </article>
  );
};

export default ServiceCard;
