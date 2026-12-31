"use client";

import Link from "next/link";
import { CmsText, useVisualEditing } from "@/components/cms/edit-context";
import { fillPrices, mentionsPrice } from "@/content/landing-pages/prices";
import type { PageContent } from "@/content/landing-pages/schema";
import type { CatalogPricingSettings } from "@/lib/booking-settings";
import styles from "./landing.module.css";

/** Native disclosures: one open at a time. In the panel all stay open, so every answer can be edited. */
export function Questions({ items, prices }: { items: PageContent["questions"]["items"]; prices: CatalogPricingSettings }) {
  const editing = useVisualEditing()?.enabled;
  // A text being edited cannot sit inside a control.
  const Item = editing ? "div" : "details", Ask = editing ? "div" : "summary";
  return <div>{items.map((item, index) => <Item key={index} className={styles.question} {...(editing ? { "data-open": true } : { name: "duvidas", open: index === 0, "data-track-question": item.question })}>
    <Ask className={styles.ask}><h3><CmsText field={`questions.items.${index}.question`} value={item.question} /></h3><i aria-hidden="true" /></Ask>
    <p><CmsText field={`questions.items.${index}.answer`} value={item.answer}>{fillPrices(item.answer, prices)}</CmsText>{mentionsPrice(item.answer) && <> <Link href="/catalogo">Ver todos os valores</Link></>}</p>
  </Item>)}</div>;
}
