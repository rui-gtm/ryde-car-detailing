import { Check, Phone, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import BookingForm from "@/components/BookingForm";
import GoogleG from "@/components/GoogleG";
import garagePhoto from "@/assets/ceramic-garage.webp";
import { BUSINESS, GOOGLE_REVIEWS } from "@/data/business";
import { checklist } from "@/data/bookingChecklist";
import { CERAMIC_FACTS } from "@/data/ceramicContent";

// Top of the Ceramic Coating page: the headline and key facts on the left, a short quote form on the
// right. Same form, API and email as the booking page, with the package already set to ceramic.
const CeramicHero = ({ packageValue }: { packageValue: string }) => (
  <section className="relative overflow-hidden text-white" aria-labelledby="ceramic-title">
    <img
      src={garagePhoto}
      alt="White Porsche Macan with a deep gloss finish, reflecting the hexagon lights in a detailing garage"
      width={1200}
      height={1600}
      loading="eager"
      decoding="async"
      {...({ fetchpriority: "high" } as object)}
      className="absolute inset-0 h-full w-full object-cover object-[50%_58%]"
    />
    <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/70 to-ink/55" aria-hidden="true" />
    <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[hsl(216_55%_9%)]" aria-hidden="true" />

    <div className="container relative mx-auto grid items-center gap-10 px-4 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14 lg:px-8">
      <div>
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.25em] text-sky-300">Mobile ceramic coating</p>
        <h1
          id="ceramic-title"
          className="text-5xl font-medium leading-[1.05] tracking-tighter [text-shadow:0_2px_40px_rgba(0,0,0,0.5)] sm:text-6xl md:text-7xl"
        >
          Ceramic Coating in Ryde, NSW
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/90 sm:text-xl">
          Long-term paint protection, applied at your home or workplace. Choose 3, 5, 7 or 10 years of protection and
          we&apos;ll quote it for your car.
        </p>

        <ul className="mt-7 flex flex-wrap gap-x-8 gap-y-3">
          {CERAMIC_FACTS.map((fact) => (
            <li key={fact} className="flex items-center gap-2.5 text-lg text-white/95">
              <Check className="h-5 w-5 shrink-0 text-sky-300" strokeWidth={2.5} aria-hidden="true" />
              {fact}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button size="lg" className="h-12 px-7 text-base sm:h-14 sm:text-lg" asChild>
            <a href="#quote">Get a Ceramic Quote</a>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-12 gap-2 border-white/30 bg-white/5 px-7 text-base text-white backdrop-blur-sm hover:bg-white/15 hover:text-white sm:h-14 sm:text-lg"
            asChild
          >
            <a href={BUSINESS.phoneHref}>
              <Phone className="h-5 w-5" />
              Call {BUSINESS.phoneDisplay}
            </a>
          </Button>
        </div>

        <a
          href={BUSINESS.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center gap-3 rounded-full bg-white/10 py-2 pl-2.5 pr-5 backdrop-blur-md transition-colors hover:bg-white/15"
          aria-label={`${GOOGLE_REVIEWS.rating.toFixed(1)} stars from ${GOOGLE_REVIEWS.count} Google reviews`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white">
            <GoogleG className="h-5 w-5" />
          </span>
          <span className="flex items-center gap-2">
            <span className="text-lg font-semibold leading-none">{GOOGLE_REVIEWS.rating.toFixed(1)}</span>
            <span className="flex gap-0.5" aria-hidden="true">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </span>
            <span className="text-sm text-white/75">{GOOGLE_REVIEWS.count} Google reviews</span>
          </span>
        </a>
      </div>

      <div
        id="quote"
        className="scroll-mt-28 rounded-2xl border border-white/10 bg-panel/90 p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] backdrop-blur-md sm:p-8"
      >
        <h2 className="text-2xl font-medium tracking-tight text-white">Get a Ceramic Coating Quote</h2>
        <p className="mt-1 text-sm text-white/65">Tell us about your car and we&apos;ll call or email to confirm.</p>
        <div className="mt-6">
          <BookingForm
            compact
            defaultPackage={packageValue}
            confirmChecklist={checklist}
            contactPhone={{
              href: BUSINESS.phoneHref,
              label: `Any questions? Please call or text: ${BUSINESS.phoneDisplay}`,
            }}
          />
        </div>
      </div>
    </div>
  </section>
);

export default CeramicHero;
