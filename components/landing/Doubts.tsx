"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import brand from "@/components/brand/brand.module.css";
import { LoopVideo } from "@/components/brand/LoopVideo";
import { CmsText, useVisualEditing } from "@/components/cms/edit-context";
import type { Scene } from "@/content/landing-pages/layout";
import type { PageContent } from "@/content/landing-pages/schema";
import { trackEvent } from "@/lib/analytics";
import { Contact, type ContactContext } from "./Contact";
import styles from "./landing.module.css";

type Quote = PageContent["comments"]["quotes"][number] & { index: number };
type Props = { content: PageContent["doubts"]; scenes: Scene[]; context: ContactContext; quote?: { option: number; from: Quote } };

/** Four sentences to touch. Each one brings its own scene, its answer and a button whose message already says the reason. */
export function Doubts({ content, scenes, context, quote }: Props) {
  const editing = useVisualEditing();
  const [chosen, setChosen] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]);
  const tabs = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLElement>(null);
  // In the panel, selecting a field of another sentence brings that sentence to the front.
  const selected = editing?.enabled ? /^doubts\.options\.(\d)/.exec(editing.selected ?? "")?.[1] : undefined;
  const current = selected === undefined ? chosen : Number(selected);

  const choose = (index: number) => {
    if (index !== chosen) trackEvent({ name: "detail_open", detail: `objecao-${index + 1}` });
    setChosen(index);
    setSeen((list) => (list.includes(index) ? list : [...list, index]));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (editing?.enabled) return;
    const last = content.options.length - 1;
    const next = { ArrowRight: current + 1, ArrowDown: current + 1, ArrowLeft: current - 1, ArrowUp: current - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = next < 0 ? last : next > last ? 0 : next;
    choose(index);
    tabs.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[index].focus();
  };

  useEffect(() => {
    const list = tabs.current;
    if (!list) return;
    const place = () => {
      const tab = list.querySelectorAll<HTMLElement>(`.${styles.tab}`)[current];
      if (!tab || !marker.current) return;
      Object.assign(marker.current.style, { width: `${tab.offsetWidth}px`, height: `${tab.offsetHeight}px`, transform: `translate(${tab.offsetLeft}px, ${tab.offsetTop}px)` });
      list.dataset.ready = "true";
    };
    const observer = new ResizeObserver(place);
    observer.observe(list);
    return () => observer.disconnect();
  }, [current]);

  return <div className={styles.stage} data-quote={quote ? true : undefined} data-hides-contact>
    {scenes.map((scene, index) => <div key={index} className={styles.scene} data-on={index === current}>
      <Image src={scene.glow} alt="" width={600} height={760} unoptimized className={styles.glow} />
      {(seen.includes(index) || index === current) && <div className={styles.media} data-short={"photo" in scene || scene.phone ? true : undefined} style={{ "--focus-point": scene.position, "--phone-focus": scene.phone ?? scene.position } as React.CSSProperties}>
        {"video" in scene
          ? <LoopVideo src={`/videos/${scene.video}`} poster={`/images/marca/${scene.video}.webp`} label={scene.label} active={index === current} />
          : <Image src={scene.photo} alt="" width={scene.width} height={scene.height} sizes="(min-width: 900px) 620px, 100vw" quality={85} />}
      </div>}
    </div>)}
    <div ref={tabs} className={`${styles.tabs} ${brand.glass}`} role={editing?.enabled ? undefined : "tablist"} aria-labelledby="doubts-title" onKeyDown={onKeyDown}>
      <i ref={marker} className={styles.marker} aria-hidden="true" />
      {content.options.map((option, index) => editing?.enabled
        // A text being edited cannot sit inside a control.
        ? <div key={index} id={`frase-${index + 1}`} className={styles.tab} aria-current={index === current} onClick={() => choose(index)}><CmsText field={`doubts.options.${index}.label`} value={option.label} /></div>
        : <button key={index} type="button" role="tab" className={styles.tab} id={`frase-${index + 1}`} aria-controls={`resposta-${index + 1}`} aria-selected={index === current} tabIndex={index === current ? 0 : -1} onClick={() => choose(index)}>
        <CmsText field={`doubts.options.${index}.label`} value={option.label} />
      </button>)}
    </div>
    <div className={`${styles.answer} ${brand.glass}`}>
      {content.options.map((option, index) => <div key={index} role="tabpanel" id={`resposta-${index + 1}`} aria-labelledby={`frase-${index + 1}`} data-on={index === current}>
        <h3><CmsText field={`doubts.options.${index}.title`} value={option.title} /></h3>
        <p><CmsText field={`doubts.options.${index}.body`} value={option.body} /></p>
        {quote?.option === index && <blockquote>“<CmsText field={`comments.quotes.${quote.from.index}.quote`} value={quote.from.quote} />” <cite>{quote.from.name}, {quote.from.source.replace(/^No /, "no ").replace(/, em .*/, "")}</cite></blockquote>}
        <Contact context={context} content={option} field={`doubts.options.${index}`} tracking={{ placement: `doubt_${(index + 1) as 1 | 2 | 3 | 4}`, offer: "a-definir" }} />
      </div>)}
    </div>
  </div>;
}
