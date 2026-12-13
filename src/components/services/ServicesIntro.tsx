import { Check } from "lucide-react";
import interiorImage from "@/assets/interiorImage-5.webp";
import exteriorImage from "@/assets/exteriorImage-3.webp";

const POINTS = [
  "Hand washing only — never automatic brushes",
  "Wheels and tyres included in every service",
  "3 month ceramic sealant included with Ryde's Exterior Special and the Full Detail",
  "Clear starting prices, and ceramic coating quoted per car before you book",
];

// The /services page's "Overview" block — sits directly under the page hero
// and sets the "everything is mobile, priced up front" framing before the
// service cards and comparison table below get into specifics.
const ServicesIntro = () => {
  return (
    <section className="py-16 md:py-20 bg-transparent" aria-labelledby="services-overview-title">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
            <h2 id="services-overview-title" className="text-3xl md:text-4xl font-bold text-foreground mt-2 mb-4">
              Everything we do is mobile
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              There's no workshop. Every service is carried out where your car already is — a driveway, an
              apartment car park or a workplace bay.
            </p>
            <p className="text-muted-foreground leading-relaxed mt-3">
              We bring the products and the know-how. You provide access to mains water and a standard power
              outlet near the car, and the car doesn't move.
            </p>
            <ul className="mt-6 space-y-3">
              {POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-foreground">{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <img
              src={interiorImage}
              alt="Detailer cleaning the interior of a car"
              className="rounded-xl w-full aspect-[4/3] object-cover shadow-lg"
              loading="lazy"
            />
            <img
              src={exteriorImage}
              alt="Detailer hand washing the exterior of a car"
              className="hidden sm:block absolute -bottom-6 -left-6 w-2/5 aspect-square object-cover rounded-xl border-4 border-background shadow-lg"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesIntro;
