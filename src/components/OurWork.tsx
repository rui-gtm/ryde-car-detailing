import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Dialog, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import SectionHeading from "@/components/SectionHeading";
import { OUR_WORK } from "@/data/ourWork";

// "Our Work": eight photos in a 2 x 4 grid, all the same size. Click one to open it larger, then use the
// arrows (or the left/right keys) to move through them.
const OurWork = () => {
  const [open, setOpen] = useState<number | null>(null);

  const step = (by: number) =>
    setOpen((current) => (current === null ? null : (current + by + OUR_WORK.length) % OUR_WORK.length));

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const current = open === null ? null : OUR_WORK[open];

  return (
    <section id="our-work" className="scroll-mt-24 bg-transparent py-16 md:py-20" aria-labelledby="our-work-title">
      <div className="container mx-auto px-4 lg:px-8">
        <SectionHeading
          title={<span id="our-work-title">Our Work</span>}
          description="A selection of the cars we've looked after. Tap a photo to see it larger."
          className="mb-12 md:mx-auto md:text-center"
        />

        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {OUR_WORK.map((photo, i) => (
            <li key={photo.thumb}>
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="group block w-full overflow-hidden rounded-xl border border-white/10 bg-panel/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                aria-label={`View larger: ${photo.alt}`}
              >
                <img
                  src={photo.thumb}
                  alt={photo.alt}
                  width={720}
                  height={960}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Dialog open={open !== null} onOpenChange={(isOpen) => !isOpen && setOpen(null)}>
        <DialogPortal>
          <DialogOverlay className="z-[80] bg-black/90" />
          <DialogPrimitive.Content
            className="fixed inset-0 z-[80] flex items-center justify-center px-4 pb-16 pt-4 focus:outline-none sm:px-10 sm:pb-16 sm:pt-10"
            aria-describedby={undefined}
          >
            <DialogTitle className="sr-only">{current?.alt ?? "Photo"}</DialogTitle>

            <DialogPrimitive.Close
              className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              aria-label="Close"
            >
              <X className="h-6 w-6" />
            </DialogPrimitive.Close>

            {current && (
              <img
                src={current.full}
                alt={current.alt}
                className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
              />
            )}

            <button
              type="button"
              onClick={() => step(-1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:left-6"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-7 w-7" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:right-6"
              aria-label="Next photo"
            >
              <ChevronRight className="h-7 w-7" />
            </button>

            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-4 py-1.5 text-sm text-white/80">
              {open !== null ? open + 1 : 0} / {OUR_WORK.length}
            </p>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>
    </section>
  );
};

export default OurWork;
