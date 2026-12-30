"use client";

import { useEffect } from "react";
import { trackEvent, type AnalyticsItem } from "@/lib/analytics";

const DWELL_MS = 1000;

/** Reports each section and catalog item once per page, after a second on screen, plus every catalog detail opened. */
export function ViewTracker({ pathname }: { pathname: string }) {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const timers = new Map<Element, ReturnType<typeof setTimeout>>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        clearTimeout(timers.get(target));
        if (!isIntersecting) continue;
        timers.set(target, setTimeout(() => {
          observer.unobserve(target);
          const { trackItems } = (target as HTMLElement).dataset;
          if (trackItems) (JSON.parse(trackItems) as AnalyticsItem[]).forEach((item) => trackEvent({ name: "view_item", currency: "BRL", items: [item] }));
          else trackEvent({ name: "section_view", section: target.id });
        }, DWELL_MS));
      }
      // The middle band of the screen: works for sections taller than the phone.
    }, { rootMargin: "-40% 0px -40% 0px" });

    document.querySelectorAll("main section[id], main [data-track-items]").forEach((node) => observer.observe(node));
    // `toggle` does not bubble, so it is caught on the way down.
    // A detail that is born open also fires it: that one only counts after being closed.
    const bornOpen = new Set<EventTarget>(document.querySelectorAll("details[open]"));
    const onToggle = ({ target }: Event) => {
      if (!(target instanceof HTMLDetailsElement)) return;
      if (!target.open) bornOpen.delete(target);
      else if (bornOpen.has(target)) return;
      else if (target.dataset.trackQuestion) trackEvent({ name: "faq_open", question: target.dataset.trackQuestion });
      else if (target.dataset.trackDetail) trackEvent({ name: "detail_open", detail: target.dataset.trackDetail });
    };
    document.addEventListener("toggle", onToggle, true);
    return () => {
      document.removeEventListener("toggle", onToggle, true);
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [pathname]);

  return null;
}
