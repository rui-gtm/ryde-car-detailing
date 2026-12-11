import { useEffect, useRef } from "react";
import SectionHeading from "@/components/SectionHeading";
import { CERAMIC_CLIPS, type CeramicClip } from "@/data/ceramicMedia";

const MEDIA_CLASS =
  "aspect-[4/5] w-full rounded-xl border border-white/20 bg-ink object-cover shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]";

// Plays silently on a loop like a GIF, but only downloads once it's near the
// screen (no `autoplay`, `preload="none"`, poster set then too) and pauses when
// scrolled away, so the clips (several MB) don't compete with the page's first
// paint. The server and first client render are identical; the poster and
// playback are added in an effect.
const LoopingClip = ({ clip }: { clip: CeramicClip }) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    const play = () => {
      if (clip.poster && !video.poster) video.poster = clip.poster;
      video.play().catch(() => {});
    };

    if (!("IntersectionObserver" in window)) {
      play();
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? play() : video.pause()),
      { rootMargin: "200px 0px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [clip.poster]);

  return (
    <video
      ref={ref}
      loop
      muted
      playsInline
      preload="none"
      aria-label={clip.alt}
      className={MEDIA_CLASS}
    >
      <source src={clip.video} type="video/mp4" />
    </video>
  );
};

// "Ceramic coating in action": its own section with the demonstration clips.
const CeramicMedia = () => (
  <section className="bg-transparent py-24" aria-labelledby="ceramic-media-title">
    <div className="container mx-auto px-4 lg:px-8">
      <SectionHeading
        title="Ceramic Coating in Action"
        description="See how water behaves on a coated panel."
      />
      <span id="ceramic-media-title" className="sr-only">
        Ceramic coating demonstrations
      </span>

      <div className="mx-auto grid max-w-[1400px] gap-8 md:grid-cols-2 lg:gap-12">
        {CERAMIC_CLIPS.map((clip) => (
          <figure key={clip.caption}>
            {clip.video ? (
              <LoopingClip clip={clip} />
            ) : (
              <img src={clip.image} alt={clip.alt} loading="lazy" decoding="async" className={MEDIA_CLASS} />
            )}
          </figure>
        ))}
      </div>
    </div>
  </section>
);

export default CeramicMedia;
