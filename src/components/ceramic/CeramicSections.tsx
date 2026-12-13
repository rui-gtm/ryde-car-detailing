import { Link } from "react-router-dom";
import { Check, Droplets, Gem, ShieldCheck, Sparkles, Sun, Timer, Wrench, Zap, Home, AlertCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import SectionHeading from "@/components/SectionHeading";
import {
  CERAMIC_AFTERCARE,
  CERAMIC_BENEFITS,
  CERAMIC_CORRECTION,
  CERAMIC_EXPECTATIONS,
  CERAMIC_ON_THE_DAY,
  CERAMIC_SCENARIOS,
  CERAMIC_STEPS,
} from "@/data/ceramicContent";

// One matte panel style shared by every card on the page (matches the rest of the site).
const PANEL = "rounded-2xl border border-white/10 bg-panel/90";

const BENEFIT_ICONS: LucideIcon[] = [Gem, Sun, Droplets, Sparkles, ShieldCheck, Timer];
const DAY_ICONS: LucideIcon[] = [Zap, Home, Timer];

/** What it is, what you get, and what it won't do. */
export const CeramicBenefits = () => (
  <section className="bg-transparent py-20 md:py-24" aria-labelledby="ceramic-what-title">
    <div className="container mx-auto px-4 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-20">
        <SectionHeading eyebrow="The basics" title="What is ceramic coating?" className="mb-0" />
        <span id="ceramic-what-title" className="sr-only">
          What ceramic coating is and what it does
        </span>
        <div className="space-y-5 text-xl leading-relaxed text-white/85">
          <p>
            Ceramic and graphene coatings are long-term paint protection. They bond to your paintwork and form a
            durable, water-repelling layer that boosts gloss while protecting against UV damage, chemicals, dirt and
            everyday contamination.
          </p>
          <p>
            Waxes and sealants last weeks or months. A coating is designed to last years, so your car stays cleaner for
            longer, washing is easier, and your paint keeps its gloss.
          </p>
        </div>
      </div>

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CERAMIC_BENEFITS.map((benefit, i) => {
          const Icon = BENEFIT_ICONS[i % BENEFIT_ICONS.length];
          return (
            <div key={benefit.title} className={`${PANEL} p-7`}>
              <Icon className="h-7 w-7 text-sky-300" aria-hidden="true" />
              <h3 className="mt-5 text-2xl font-medium text-white">{benefit.title}</h3>
              <p className="mt-2 text-lg leading-relaxed text-white/75">{benefit.text}</p>
            </div>
          );
        })}
      </div>

      <div className={`${PANEL} mt-8 flex flex-col gap-4 p-7 md:flex-row md:items-start md:gap-8`}>
        <div className="flex items-center gap-3 md:w-64 md:shrink-0">
          <AlertCircle className="h-6 w-6 shrink-0 text-sky-300" aria-hidden="true" />
          <h3 className="text-2xl font-medium text-white">Honest expectations</h3>
        </div>
        <ul className="space-y-2.5">
          {CERAMIC_EXPECTATIONS.map((item) => (
            <li key={item} className="flex items-start gap-3 text-lg leading-relaxed text-white/85">
              <Check className="mt-1 h-4 w-4 shrink-0 text-white/60" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

/** Numbered timeline of how a coating job runs. */
export const CeramicProcess = () => (
  <section id="process" className="scroll-mt-24 bg-transparent py-20 md:py-24" aria-labelledby="ceramic-process-title">
    <div className="container mx-auto px-4 lg:px-8">
      <SectionHeading
        eyebrow="Our process"
        title="How a ceramic coating job runs"
        description="The coating is only as good as the paint underneath it, so most of the work is preparation."
      />
      <span id="ceramic-process-title" className="sr-only">
        The steps in a ceramic coating job
      </span>

      <ol className="grid gap-5 md:grid-cols-2">
        {CERAMIC_STEPS.map((step, i) => (
          <li key={step.title} className={`${PANEL} flex gap-5 p-6 md:p-7 ${i === CERAMIC_STEPS.length - 1 ? "md:col-span-2" : ""}`}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 text-xl font-medium text-white">
              {i + 1}
            </span>
            <div>
              <h3 className="text-2xl font-medium text-white">{step.title}</h3>
              <p className="mt-1.5 text-lg leading-relaxed text-white/75">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

/** Which situation are you in, plus what paint correction is. */
export const CeramicGuide = ({ packageValue }: { packageValue: string }) => (
  <section className="bg-transparent py-20 md:py-24" aria-labelledby="ceramic-guide-title">
    <div className="container mx-auto px-4 lg:px-8">
      <SectionHeading
        eyebrow="Getting it right"
        title="Which option is right for your car?"
        description="The right choice depends on your paint and how long you'll keep the car. We'll confirm it when we see your photos."
      />
      <span id="ceramic-guide-title" className="sr-only">
        Choosing a ceramic coating option and paint correction
      </span>

      <div className="grid gap-5 md:grid-cols-3">
        {CERAMIC_SCENARIOS.map((item) => (
          <div key={item.title} className={`${PANEL} p-7`}>
            <h3 className="text-2xl font-medium text-white">{item.title}</h3>
            <p className="mt-2 text-lg leading-relaxed text-white/75">{item.text}</p>
          </div>
        ))}
      </div>

      <div className={`${PANEL} mt-8 p-7 lg:p-9`}>
        <div className="flex items-center gap-3">
          <Wrench className="h-6 w-6 text-sky-300" aria-hidden="true" />
          <h3 className="text-2xl font-medium text-white">Paint correction before coating</h3>
        </div>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed text-white/75">
          A coating locks in the finish underneath it, so any swirl marks or light scratches are best polished out
          first. Paint correction is quoted to suit your car.
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {CERAMIC_CORRECTION.map((item) => (
            <div key={item.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
              <h4 className="text-xl font-medium text-white">{item.title}</h4>
              <p className="mt-1.5 text-lg leading-relaxed text-white/75">{item.text}</p>
            </div>
          ))}
        </div>
        <Button size="lg" className="mt-7 h-12 px-8 text-base" asChild>
          <Link to={`/book?package=${packageValue}`}>Ask about correction and coating</Link>
        </Button>
      </div>
    </div>
  </section>
);

/** Looking after the coating, and what we need on the day. */
export const CeramicAftercare = () => (
  <section className="bg-transparent py-20 md:py-24" aria-labelledby="ceramic-care-title">
    <div className="container mx-auto px-4 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <SectionHeading
            eyebrow="Aftercare"
            title="Looking after your coating"
            description="A general guide. We'll give you instructions for your coating when we finish."
          />
          <span id="ceramic-care-title" className="sr-only">
            How to look after a ceramic coating
          </span>
          <ul className="space-y-4">
            {CERAMIC_AFTERCARE.map((item) => (
              <li key={item} className="flex items-start gap-3 text-lg leading-relaxed text-white/85">
                <Check className="mt-1.5 h-5 w-5 shrink-0 text-sky-300" strokeWidth={2.5} />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <SectionHeading eyebrow="On the day" title="What we need from you" description="We bring everything else to your door." />
          <div className="space-y-4">
            {CERAMIC_ON_THE_DAY.map((item, i) => {
              const Icon = DAY_ICONS[i % DAY_ICONS.length];
              return (
                <div key={item.title} className={`${PANEL} flex gap-4 p-6`}>
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-sky-300" aria-hidden="true" />
                  <div>
                    <h3 className="text-xl font-medium text-white">{item.title}</h3>
                    <p className="mt-1 text-lg leading-relaxed text-white/75">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  </section>
);
