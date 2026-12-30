"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronRight } from "@/components/brand/Icons";
import { CmsText, useVisualEditing } from "@/components/cms/edit-context";
import type { Person } from "@/content/landing-pages/authorizations";
import type { PageContent } from "@/content/landing-pages/schema";
import styles from "./landing.module.css";

type Quote = PageContent["comments"]["quotes"][number] & { index: number };

const ART: Record<Person, { src: string; width: number; height: number }> = {
  nanda: { src: "/images/marca/acrilico-sanfona.webp", width: 640, height: 369 },
  gibson: { src: "/images/marca/acrilico-triangulo.webp", width: 565, height: 640 },
  bruno: { src: "/images/marca/acrilico-zabumba.webp", width: 634, height: 640 },
};
const POSES = ["translate(0, 0) rotate(-3deg)", "translate(calc(30px * var(--spread)), 10px) rotate(calc(6deg * var(--spread))) scale(.96)", "translate(calc(-28px * var(--spread)), 16px) rotate(calc(-8deg * var(--spread))) scale(.93)"];
const LEAVE_MS = 220;

/** The outline of a São João flag: rounded corners and a notch at the bottom. */
function flag(width: number, height: number) {
  const radius = 30, notch = height * .15, middle = width / 2, side = Math.hypot(middle, notch), x = middle / side * radius, y = notch / side * radius;
  return `path("M0 ${radius}Q0 0 ${radius} 0L${width - radius} 0Q${width} 0 ${width} ${radius}L${width} ${height - radius}Q${width} ${height} ${width - x} ${height - y}L${middle + x} ${height - notch + y}Q${middle} ${height - notch} ${middle - x} ${height - notch + y}L${x} ${height - y}Q0 ${height} 0 ${height - radius}Z")`;
}

export function Comments({ quotes, children }: { quotes: Quote[]; children: React.ReactNode }) {
  const editing = useVisualEditing();
  const [turn, setTurn] = useState({ front: 0, leaving: -1, moved: false });
  const [shape, setShape] = useState<string>();
  const pile = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const total = quotes.length;
  const selected = editing?.enabled ? quotes.findIndex((quote) => editing.selected?.startsWith(`comments.quotes.${quote.index}.`)) : -1;
  const front = selected >= 0 ? selected : turn.front;

  useEffect(() => {
    const node = pile.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setShape(flag(node.offsetWidth, node.offsetHeight)));
    observer.observe(node);
    return () => { observer.disconnect(); clearTimeout(timer.current); };
  }, []);

  const go = (step: 1 | -1) => {
    clearTimeout(timer.current);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTurn({ front: (front + step + total) % total, leaving: step > 0 && !calm ? front : -1, moved: true });
    if (step > 0 && !calm) timer.current = setTimeout(() => setTurn((now) => ({ ...now, leaving: -1 })), LEAVE_MS);
  };
  const release = (x: number) => {
    if (start.current !== null && total > 1 && Math.abs(x - start.current) > 40) go(x < start.current ? 1 : -1);
    start.current = null;
  };

  return <>
    <div ref={pile} className={styles.pile} data-single={total === 1 || undefined} onPointerDown={(event) => { start.current = event.clientX; }} onPointerUp={(event) => release(event.clientX)} onPointerCancel={() => { start.current = null; }}>
      {quotes.map((quote, index) => {
        const place = (index - front + total) % total;
        const leaving = index === turn.leaving;
        const style: CSSProperties = leaving ? { zIndex: 30, opacity: 0, transform: "translateX(calc(-1 * var(--away))) rotate(-16deg)" } : { zIndex: 20 - place, transform: POSES[place] };
        return <figure key={quote.key} data-person={quote.key} data-front={place === 0} aria-hidden={place > 0} style={style}>
          <div className={styles.card} style={{ clipPath: shape }}>
            <blockquote data-length={quote.quote.length > 120 ? "long" : quote.quote.length < 50 ? "short" : undefined}>“<CmsText field={`comments.quotes.${quote.index}.quote`} value={quote.quote} />”</blockquote>
            <figcaption><b><CmsText field={`comments.quotes.${quote.index}.name`} value={quote.name} /></b><CmsText field={`comments.quotes.${quote.index}.source`} value={quote.source} /></figcaption>
          </div>
          <Image {...ART[quote.key]} alt="" draggable={false} sizes="290px" quality={85} className={styles.piece} />
        </figure>;
      })}
    </div>
    <p className={styles.announce} aria-live="polite">{turn.moved && `Comentário ${front + 1} de ${total}: ${quotes[front].quote} ${quotes[front].name}`}</p>
    <div className={styles.browse}>
      {children}
      {total > 1 && <div>
        <button type="button" aria-label="Comentário anterior" onClick={() => go(-1)}><ChevronRight /></button>
        <button type="button" aria-label="Próximo comentário" onClick={() => go(1)}><ChevronRight /></button>
      </div>}
    </div>
  </>;
}
