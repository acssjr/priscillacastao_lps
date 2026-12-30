import { getImageProps } from "next/image";
import styles from "./brand.module.css";

type Source = { src: string; width: number; height: number; sizes: string };

/** One photo with its own framing for phone and desktop, without downloading both. */
export function Photo({ phone, desktop, alt, priority = false }: { phone?: Source; desktop?: Source; alt: string; priority?: boolean }) {
  const loading = priority ? { loading: "eager", fetchPriority: "high" } as const : { loading: "lazy" } as const;
  const main = phone ?? desktop!;
  const { props: { srcSet, ...image } } = getImageProps({ ...main, ...loading, alt, quality: 85 });
  const wide = phone && desktop && getImageProps({ ...desktop, alt, quality: 85 }).props.srcSet;
  return <picture className={styles.photo}>
    {wide && <source media="(min-width: 900px)" srcSet={wide} sizes={desktop.sizes} />}
    {/* eslint-disable-next-line jsx-a11y/alt-text -- getImageProps gives the optimised attributes, alt included */}
    <img {...image} srcSet={srcSet} />
  </picture>;
}
