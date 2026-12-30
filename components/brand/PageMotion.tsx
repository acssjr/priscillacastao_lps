"use client";

import { useEffect } from "react";

const ease = (x: number) => (x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2);

/**
 * Scroll behaviour shared by the brand pages. Everything works without it: links jump and sheets scroll normally.
 * - In-page links travel to the section, speeding up and slowing down; any gesture takes the control back.
 * - `[data-stack]`: the first child stays put while the next sheet covers it.
 */
export function PageMotion() {
  useEffect(() => {
    // The site-wide smooth scroll would fight with the travel below and delay keyboard focus.
    const root = document.documentElement;
    root.style.scrollBehavior = "auto";
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const release = () => { cancelAnimationFrame(frame); frame = 0; };
    const gestures = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

    const travel = (target: HTMLElement, done: () => void) => {
      release();
      const from = window.scrollY;
      // Measured on every frame: images and videos may still change the height on the way.
      const top = () => {
        const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        const limit = root.scrollHeight - window.innerHeight;
        return Math.max(0, Math.min(limit, target.getBoundingClientRect().top + window.scrollY - margin));
      };
      const duration = calm.matches ? 0 : Math.min(1400, 650 + Math.abs(top() - from) * .35);
      const start = performance.now();
      const step = (now: number) => {
        const progress = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
        window.scrollTo({ top: from + (top() - from) * ease(progress), behavior: "instant" });
        if (progress < 1) frame = requestAnimationFrame(step);
        else { frame = 0; done(); }
      };
      frame = requestAnimationFrame(step);
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('main a[href^="#"]') : null;
      const target = link && document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      travel(target, () => {
        window.history.pushState(null, "", link.hash);
        if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      });
    };

    const stacks = Array.from(document.querySelectorAll<HTMLElement>("[data-stack]"));
    // A first child taller than the screen is held by its end, so nothing is left unseen.
    const hold = () => stacks.forEach((stack) => {
      const back = stack.firstElementChild as HTMLElement;
      const sheet = back.nextElementSibling as HTMLElement;
      const overlap = stack.dataset.stack === "cover" ? -parseFloat(getComputedStyle(sheet).marginTop) : 0;
      back.style.setProperty("--hold", `${Math.min(0, window.innerHeight + overlap - back.offsetHeight)}px`);
    });
    // Keyboard focus may land on something the sheet already covers: scroll back to it.
    const uncover = (event: FocusEvent) => {
      const node = event.target as HTMLElement;
      if (!node.matches(":focus-visible")) return;
      // A card peeking from the side of a rail counts as visible for the browser, but not for the reader.
      const side = node.getBoundingClientRect();
      if (side.left < 0 || side.right > window.innerWidth) node.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
      const back = node.closest<HTMLElement>("[data-stack] > :first-child");
      if (!back) return;
      requestAnimationFrame(() => {
        const box = node.getClientRects()[0];
        if (!box) return;
        const hit = document.elementFromPoint(box.left + box.width / 2, Math.max(1, Math.min(window.innerHeight - 1, box.bottom - 4)));
        if (box.top >= 0 && box.bottom <= window.innerHeight && hit && node.contains(hit)) return;
        back.style.position = "relative";
        back.style.top = "0";
        const top = node.getBoundingClientRect().top + window.scrollY;
        const free = back.getBoundingClientRect().top + window.scrollY - (parseFloat(back.style.getPropertyValue("--hold")) || 0);
        back.style.position = back.style.top = "";
        window.scrollTo({ top: Math.min(top - window.innerHeight / 2, free), behavior: "instant" });
      });
    };

    const resize = new ResizeObserver(hold);
    stacks.forEach((stack) => resize.observe(stack));
    window.addEventListener("resize", hold);
    document.addEventListener("focusin", uncover);
    document.addEventListener("click", onClick);
    gestures.forEach((name) => window.addEventListener(name, release, { passive: true }));
    return () => {
      release();
      root.style.scrollBehavior = "";
      resize.disconnect();
      window.removeEventListener("resize", hold);
      document.removeEventListener("focusin", uncover);
      document.removeEventListener("click", onClick);
      gestures.forEach((name) => window.removeEventListener(name, release));
    };
  }, []);
  return null;
}
