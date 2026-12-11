// Media shown on the Ceramic Coating page, in order, after the photo.
// To swap or add one, import an image from src/assets/ and set `image`; for a clip use an MP4 in
// `public/videos/` (H.264, ideally under ~5 MB) and set `video` to "/videos/your-file.mp4".

export type CeramicClip = {
  caption: string;
  alt: string;
  /** An image or animated image (GIF / WebP). */
  image?: string;
  /** An MP4 in public/videos/, e.g. "/videos/window-spray.mp4". Plays silently on a loop, like a GIF. */
  video?: string;
  /** Optional still shown while the MP4 loads, e.g. "/videos/window-spray.jpg". */
  poster?: string;
};

export const CERAMIC_CLIPS: CeramicClip[] = [
  {
    caption: "Water beading and sheeting off a coated window",
    alt: "Water sprayed over the rear window and door of a white car, beading and running off",
    video: "/videos/mobileceramiccoatingnorthryde.mp4",
  },
  {
    caption: "Water running straight off a coated bonnet",
    alt: "Water running off the bonnet and headlight of a coated BMW",
    video: "/videos/mobileceramiccoatingbmwnorthryde.mp4",
  },
];
