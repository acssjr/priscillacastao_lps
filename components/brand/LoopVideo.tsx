"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./brand.module.css";

const AV1 = 'video/mp4; codecs="av01.0.08M.08"';

/**
 * Silent loop that behaves like a moving photo: downloads only when it is about to appear, plays only on screen, can be paused.
 * `active={false}` keeps it still while something else covers it. `group` shares one pause button (PauseButton) among several videos.
 * Without `poster`, it lies over a photo that is already there and follows its `position`.
 * Files: `<src>-p` (phone) and `<src>-g` (desktop), each in AV1 and in H.264 for browsers without AV1.
 */
type Group = { paused: boolean; setPaused: (paused: boolean) => void };

export function LoopVideo({ src, poster, label = "", active = true, group, position }: { src: string; poster?: string; label?: string; active?: boolean; group?: Group; position?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const own = useState(false);
  const [paused, setPaused] = group ? [group.paused, group.setPaused] : own;
  const [broken, setBroken] = useState(false);
  const stopped = useRef(false);
  const visible = useRef(false);

  const enabled = useRef(active);

  const sync = () => {
    const node = video.current;
    if (!node) return;
    if (stopped.current || !visible.current || !enabled.current) return node.pause();
    if (!node.src) node.src = `${src}-${window.matchMedia("(min-width: 900px)").matches ? "g" : "p"}${node.canPlayType(AV1) ? "-av1" : ""}.mp4`;
    // Autoplay can be refused (battery saver): the poster stays and the button offers to play.
    node.play().catch((error: unknown) => {
      if (!(error instanceof DOMException) || error.name !== "NotAllowedError") return;
      stopped.current = true;
      setPaused(true);
    });
  };

  // Some browsers announce AV1 and then fail to decode it: use the H.264 file.
  const fallBackToH264 = () => {
    const node = video.current;
    if (!node?.src.endsWith("-av1.mp4")) return setBroken(true);
    node.src = node.src.replace("-av1.mp4", ".mp4");
    sync();
  };

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stopped.current = true;
      setPaused(true);
    }
    const posterObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      if (poster) node.poster = poster;
      posterObserver.disconnect();
    }, { rootMargin: "600px 0px" });
    const observer = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; sync(); }, { rootMargin: "120px 0px" });
    // Videos wait for the page itself, so they never slow down the first screen.
    const start = () => { posterObserver.observe(node); observer.observe(node); };
    if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
    return () => { window.removeEventListener("load", start); posterObserver.disconnect(); observer.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `sync` only reads refs and the fixed `src`
  }, [poster, src]);

  useEffect(() => { enabled.current = active; stopped.current = paused; sync(); });

  return <>
    <video ref={video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} onError={fallBackToH264} style={position ? { objectPosition: position } : undefined} />
    {!group && !broken && <PauseButton paused={paused} setPaused={setPaused} label={label} />}
  </>;
}

export function PauseButton({ paused, setPaused, label }: Group & { label: string }) {
  return <button type="button" className={styles.pause} aria-label={paused ? `Tocar vídeo: ${label}` : `Pausar vídeo: ${label}`} onClick={() => setPaused(!paused)}>
    <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">{paused ? <path d="M4 2.5v13l11-6.5z" /> : <path d="M3 2h4v14H3zM11 2h4v14h-4z" />}</svg>
  </button>;
}
