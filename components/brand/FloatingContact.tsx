"use client";

import { useEffect, useState } from "react";
import { FeedbackLink } from "@/components/navigation/FeedbackLink";
import type { TrackingEvent } from "@/lib/analytics";
import { WhatsAppIcon } from "./Icons";
import styles from "./brand.module.css";

/**
 * Shows up only where no other contact is on screen: everything marked with `data-hides-contact` hides it.
 * The back of a `[data-stack]` stays put under the next sheet, so it stops counting once the sheet covers it.
 */
export function FloatingContact({ href, label, tracking }: { href: string; label: string; tracking: TrackingEvent[] }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const visible = new Set<Element>();
    const covering = new Set<Element>();
    const sheetOver = (node: Element) => node.closest("[data-stack] > :first-child")?.nextElementSibling;
    const keep = (set: Set<Element>) => (entries: IntersectionObserverEntry[]) => {
      entries.forEach(({ target, isIntersecting }) => (isIntersecting ? set.add(target) : set.delete(target)));
      setShown(![...visible].some((node) => {
        const sheet = sheetOver(node);
        return !sheet || !covering.has(sheet);
      }));
    };
    const observer = new IntersectionObserver(keep(visible));
    const sheets = new IntersectionObserver(keep(covering), { rootMargin: "0px 0px -60% 0px" });
    document.querySelectorAll("[data-hides-contact]").forEach((node) => {
      observer.observe(node);
      const sheet = sheetOver(node);
      if (sheet) sheets.observe(sheet);
    });
    return () => { observer.disconnect(); sheets.disconnect(); };
  }, []);
  return <div className={styles.floating} data-shown={shown}>
    <FeedbackLink href={href} tracking={tracking} target="_blank" rel="noopener noreferrer" feedback="Abrindo o WhatsApp…" className={styles.glass}><WhatsAppIcon /><span>{label}</span></FeedbackLink>
  </div>;
}
