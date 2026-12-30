"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./brand.module.css";

const AV1 = 'video/mp4; codecs="av01.0.08M.08"';

/**
 * Silent loop that behaves like a moving photo: downloads only when it is about to appear, plays only on screen, can be paused.
 * Files: `<src>-p` (phone) and `<src>-g` (desktop), each in AV1 and in H.264 for browsers without AV1.
 */
export function LoopVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const stopped = useRef(false);
  const visible = useRef(false);

  const sync = () => {
    const node = video.current;
    if (!node) return;
    if (stopped.current || !visible.current) return node.pause();
    if (!node.src) node.src = `${src}-${window.matchMedia("(min-width: 900px)").matches ? "g" : "p"}${node.canPlayType(AV1) ? "-av1" : ""}.mp4`;
    // Autoplay can be refused (battery saver): the poster stays and the button offers to play.
    node.play().catch((error: unknown) => {
      if (!(error instanceof DOMException) || error.name !== "NotAllowedError") return;
      stopped.current = true;
      setPaused(true);
    });
  };

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stopped.current = true;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the preference only exists in the browser
      setPaused(true);
    }
    const posterObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.poster = poster;
      posterObserver.disconnect();
    }, { rootMargin: "600px 0px" });
    const observer = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; sync(); }, { rootMargin: "120px 0px" });
    posterObserver.observe(node);
    observer.observe(node);
    return () => { posterObserver.disconnect(); observer.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `sync` only reads refs and the fixed `src`
  }, [poster, src]);

  return <>
    <video ref={video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
    <button type="button" className={styles.pause} aria-label={paused ? `Tocar vídeo: ${label}` : `Pausar vídeo: ${label}`} onClick={() => { stopped.current = !stopped.current; setPaused(stopped.current); sync(); }}>
      <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">{paused ? <path d="M4 2.5v13l11-6.5z" /> : <path d="M3 2h4v14H3zM11 2h4v14h-4z" />}</svg>
    </button>
  </>;
}
