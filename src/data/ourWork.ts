// Photos for the "Our Work" grid on the homepage (src/components/OurWork.tsx), in the order shown.
// `thumb` is the small version shown in the grid; `full` is the larger one shown when it is opened.
// To change a photo, replace the two files in src/assets/our-work/ (work-N.webp and work-N-large.webp).
import work1 from "@/assets/our-work/work-1.webp";
import work1Large from "@/assets/our-work/work-1-large.webp";
import work2 from "@/assets/our-work/work-2.webp";
import work2Large from "@/assets/our-work/work-2-large.webp";
import work3 from "@/assets/our-work/work-3.webp";
import work3Large from "@/assets/our-work/work-3-large.webp";
import work4 from "@/assets/our-work/work-4.webp";
import work4Large from "@/assets/our-work/work-4-large.webp";
import work5 from "@/assets/our-work/work-5.webp";
import work5Large from "@/assets/our-work/work-5-large.webp";
import work6 from "@/assets/our-work/work-6.webp";
import work6Large from "@/assets/our-work/work-6-large.webp";
import work7 from "@/assets/our-work/work-7.webp";
import work7Large from "@/assets/our-work/work-7-large.webp";
import work8 from "@/assets/our-work/work-8.webp";
import work8Large from "@/assets/our-work/work-8-large.webp";

export type WorkPhoto = {
  thumb: string;
  full: string;
  alt: string;
};

export const OUR_WORK: WorkPhoto[] = [
  { thumb: work1, full: work1Large, alt: "Black Corvette parked in a driveway under a blue sky" },
  { thumb: work2, full: work2Large, alt: "Yellow Audi with a glossy bonnet, parked on a paved driveway" },
  { thumb: work3, full: work3Large, alt: "Dark BMW X7 with a deep gloss finish after a wash" },
  { thumb: work4, full: work4Large, alt: "Black Mercedes-Benz CLS 450 seen from behind on a wet driveway" },
  { thumb: work5, full: work5Large, alt: "Grey Mercedes-Benz GLE being washed on a driveway" },
  { thumb: work6, full: work6Large, alt: "White Porsche Macan with a deep gloss finish under hexagon lights" },
  { thumb: work7, full: work7Large, alt: "Blue-green BMW 4 Series in an apartment car park" },
  { thumb: work8, full: work8Large, alt: "Black Audi parked on a leafy street" },
];
