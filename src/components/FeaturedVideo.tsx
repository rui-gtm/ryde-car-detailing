import { Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import SectionHeading from "@/components/SectionHeading";
import { FEATURED_VIDEO } from "@/data/featuredVideo";

// Text on the left, one portrait video on the right. Shows a silent looping MP4 when `videoSrc` is set,
// otherwise the Instagram reel (lazy-loaded, so Instagram's scripts only load near the screen).
const FeaturedVideo = () => {
  const { eyebrow, title, text, instagramUrl, embedUrl, videoSrc, poster } = FEATURED_VIDEO;

  return (
    <section id="featured-video" className="scroll-mt-24 bg-transparent py-16 md:py-20" aria-labelledby="featured-video-title">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              eyebrow={eyebrow}
              title={<span id="featured-video-title">{title}</span>}
              className="mb-6 max-w-none"
            />
            <div className="space-y-4 text-xl leading-relaxed text-white/85">
              {text.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" className="h-12 gap-2 px-7 text-base sm:h-14 sm:text-lg" asChild>
                <a href={instagramUrl} target="_blank" rel="noopener noreferrer">
                  <Instagram className="h-5 w-5" />
                  Watch on Instagram
                </a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 border-white/30 bg-white/5 px-7 text-base text-white hover:bg-white/15 hover:text-white sm:h-14 sm:text-lg"
                asChild
              >
                <a
                  href="#booking"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth", block: "center" });
                  }}
                >
                  Get a Quote
                </a>
              </Button>
            </div>
          </div>

          <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-panel/90 ">
            {videoSrc ? (
              <video
                src={videoSrc}
                poster={poster}
                className="aspect-[9/16] w-full object-cover"
                muted
                loop
                playsInline
                autoPlay
                preload="metadata"
                aria-label={title}
              />
            ) : (
              <iframe
                src={embedUrl}
                title={`${title} on Instagram`}
                loading="lazy"
                allowFullScreen
                scrolling="no"
                className="h-[44rem] w-full border-0"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedVideo;
