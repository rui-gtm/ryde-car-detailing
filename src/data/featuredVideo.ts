// The featured video on the homepage (src/components/FeaturedVideo.tsx).
//
// Right now it shows the Instagram reel through Instagram's own player. Instagram controls that
// player's sound, so it can't be forced silent. To get a silent, looping video with no Instagram
// player, put an MP4 in public/videos/ (e.g. c8-corvette.mp4) and set `videoSrc` below to
// "/videos/c8-corvette.mp4". The Instagram link then becomes a "Watch on Instagram" button.
export const FEATURED_VIDEO = {
  eyebrow: "In action",
  title: "C8 Corvette",
  text: [
    "A look at a C8 Corvette we've looked after, on camera.",
    "We come to your home or workplace, so this is what your own driveway could look like.",
  ],
  instagramUrl: "https://www.instagram.com/reel/Dgy8i_QyQvc/",
  embedUrl: "https://www.instagram.com/reel/Dgy8i_QyQvc/embed",
  videoSrc: undefined as string | undefined,
  poster: undefined as string | undefined,
};
