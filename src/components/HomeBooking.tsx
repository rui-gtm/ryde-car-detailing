import { Phone } from "lucide-react";
import BookingForm from "@/components/BookingForm";
import SectionHeading from "@/components/SectionHeading";
import { BUSINESS } from "@/data/business";
import { checklist } from "@/data/bookingChecklist";

const STEPS = [
  {
    title: "Send your details",
    text: "Your vehicle, suburb, the service you want, and a few photos if you can.",
  },
  {
    title: "We confirm and quote",
    text: "We check availability, give you a quote and agree a time that suits.",
  },
  {
    title: "We come to you",
    text: "Home, apartment car park or workplace. Your car doesn't need to move.",
  },
];

// The booking form, right on the homepage. The header and hero "Get a Quote" buttons scroll here.
// It is the same BookingForm as /book, so submissions go to the same API and email.
const HomeBooking = () => (
  <section id="booking" className="scroll-mt-24 py-24">
    <div className="container mx-auto px-4 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-[2fr_3fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow="Book"
            title="Book your detail"
            description="Fill out the form and we'll contact you to confirm your appointment."
            className="mb-10"
          />

          <ol className="space-y-6">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 text-sm font-medium text-white">
                  {i + 1}
                </span>
                <div>
                  <p className="text-lg font-medium text-white">{step.title}</p>
                  <p className="mt-1 text-base leading-relaxed text-white/70">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <a
            href={BUSINESS.phoneHref}
            className="mt-10 inline-flex items-center gap-3 rounded-full border border-white/25 bg-white/5 px-5 py-3 text-base text-white transition-colors hover:bg-white/10"
          >
            <Phone className="h-4 w-4" />
            Prefer to talk? Call or text {BUSINESS.phoneDisplay}
          </a>
        </div>

        <div className="rounded-2xl border border-white/10 bg-panel/90 p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] md:p-10">
          <BookingForm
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

export default HomeBooking;
