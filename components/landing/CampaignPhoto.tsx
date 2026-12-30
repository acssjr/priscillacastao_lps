import { getImageProps } from "next/image";
import brand from "@/components/brand/brand.module.css";
import type { LandingImage } from "@/content/landing-pages/schema";

/** Same photo, wider framing for computers. A photo chosen in the panel has only one framing. */
const WIDE: Record<string, string> = {
  "/images/marca/ensaio-01.webp": "/images/marca/ensaio-01-largo.webp",
  "/images/marca/ensaio-02.webp": "/images/marca/ensaio-02-largo.webp",
  "/images/marca/ensaio-03.webp": "/images/marca/ensaio-03-largo.webp",
};

export function CampaignPhoto({ image, field, sizes = "100vw", priority = false, wide = true }: { image: LandingImage; field: string; sizes?: string; priority?: boolean; wide?: boolean }) {
  const { src, width, height, alt, position } = image;
  const loading = priority ? { loading: "eager", fetchPriority: "high" } as const : { loading: "lazy" } as const;
  const { props } = getImageProps({ src, width, height, alt, sizes, quality: 85, ...loading });
  const wideSet = wide && WIDE[src] && getImageProps({ src: WIDE[src], width: 2618, height: 1560, alt, sizes: "100vw", quality: 85 }).props.srcSet;
  return <picture className={brand.photo}>
    {wideSet && <source media="(min-width: 900px)" srcSet={wideSet} sizes="100vw" />}
    {/* eslint-disable-next-line jsx-a11y/alt-text -- getImageProps gives the optimised attributes, alt included */}
    <img {...props} data-cms-image={field} style={position ? { objectPosition: position } : undefined} />
  </picture>;
}
