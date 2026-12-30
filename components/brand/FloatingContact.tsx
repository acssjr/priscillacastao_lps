"use client";

import { useEffect, useState } from "react";
import { FeedbackLink } from "@/components/navigation/FeedbackLink";
import type { TrackingEvent } from "@/lib/analytics";
import { WhatsAppIcon } from "./Icons";
import styles from "./brand.module.css";

/** Shows up only where no other contact is on screen: everything marked with `data-hides-contact` hides it. */
export function FloatingContact({ href, label, tracking }: { href: string; label: string; tracking: TrackingEvent[] }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => (isIntersecting ? visible.add(target) : visible.delete(target)));
      setShown(visible.size === 0);
    });
    document.querySelectorAll("[data-hides-contact]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return <div className={styles.floating} data-shown={shown}>
    <FeedbackLink href={href} tracking={tracking} target="_blank" rel="noopener noreferrer" feedback="Abrindo o WhatsApp…" className={styles.glass}><WhatsAppIcon /><span>{label}</span></FeedbackLink>
  </div>;
}
