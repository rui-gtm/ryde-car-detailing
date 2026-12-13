import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SectionHeading from "@/components/SectionHeading";
import { CERAMIC_OPTIONS } from "@/data/ceramicOptions";

// "Choose your protection": the coating options by length of protection. No prices, each car is quoted.
// One calm, matte panel with hairline dividers so it reads as a single table rather than four loud boxes.
const CeramicOptions = ({ packageValue }: { packageValue: string }) => (
  <section className="bg-transparent py-24" aria-labelledby="ceramic-options-title">
    <div className="container mx-auto px-4 lg:px-8">
      <SectionHeading
        eyebrow="Options"
        title="Choose your protection"
        description="Every option starts with a full paint clean and prep, then the coating goes on. The main difference between them is how long the protection lasts."
      />
      <span id="ceramic-options-title" className="sr-only">
        Ceramic coating options by length of protection
      </span>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[hsl(216_45%_8%/0.92)]">
        <div className="grid divide-y divide-white/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {CERAMIC_OPTIONS.map((option, i) => (
            <div
              key={option.years}
              className={`flex flex-col p-8 lg:p-10 ${i > 1 ? "sm:border-t sm:border-white/10 lg:border-t-0" : ""} ${
                i % 2 === 1 ? "sm:border-l sm:border-white/10 lg:border-l-0" : ""
              }`}
            >
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-sky-200/70">{option.type}</p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="text-7xl font-light leading-none tracking-tight text-white">{option.years}</span>
                <span className="text-lg text-white/55">years</span>
              </p>
              <p className="mt-4 text-base tracking-wide text-white/60">{option.product}</p>
              <p className="mt-6 flex-1 text-lg leading-relaxed text-white/80">{option.summary}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-6 border-t border-white/10 px-8 py-6 md:flex-row md:items-center md:justify-between lg:px-10">
          <p className="max-w-2xl text-base leading-relaxed text-white/65">
            Quoted per car. The options above are a guide: final price depends on the size and condition of your
            car, and we'll confirm the right option when you get in touch.
          </p>
          <Button size="lg" className="h-12 shrink-0 px-8 text-base" asChild>
            <Link to={`/book?package=${packageValue}`}>Get a coating quote</Link>
          </Button>
        </div>
      </div>
    </div>
  </section>
);

export default CeramicOptions;
