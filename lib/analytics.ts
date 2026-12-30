import type { OfferKey } from "@/content/landing-pages/schema";
import { readConsent } from "./consent";

export type CatalogItemId =
  | "aula-individual-1"
  | "aula-individual-4"
  | "aula-dupla"
  | "aula-grupo"
  | "curso-consciencia-corporal"
  | "curso-musicalidade"
  | "curso-autonomia"
  | "curso-combo-3";

export type AnalyticsItem = {
  item_id: CatalogItemId;
  item_name: string;
  item_category: "aula" | "curso";
  price?: number;
};

export type Offer = OfferKey | CatalogItemId | "ajuda-para-escolher" | "a-definir";

export type TrackingEvent =
  | {
      name: "whatsapp_click";
      placement: "header" | "mobile_menu" | "hero" | "proof" | "format" | "format_alternative" | "sticky" | "closing" | "footer" | "catalog_item" | "catalog_help" | "bio_card";
      offer: Offer;
      offer_price?: number;
    }
  | { name: "view_item"; currency: "BRL"; items: AnalyticsItem[] }
  | { name: "select_item"; item_list_id: "catalogo"; items: AnalyticsItem[] }
  | { name: "bio_link_click"; link_id: "catalogo" | "portfolio" | "trajetoria" | "instagram" }
  | { name: "section_view"; section: string }
  | { name: "detail_open"; detail: string }
  | { name: "proof_open"; source: "instagram" }
  | { name: "faq_open"; question: string };

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

// Which page, and which moment of the student, the event came from.
const PAGE_CONTEXT: Record<string, { page_type: string; audience?: string }> = {
  "/": { page_type: "landing", audience: "iniciante" },
  "/evolua-no-forro": { page_type: "landing", audience: "ja_danca" },
  "/forro-roots": { page_type: "landing", audience: "roots" },
  "/links": { page_type: "bio" },
  "/catalogo": { page_type: "catalogo" },
};

/** Panel prices are free text ("R$ 439,90"): anything unreadable is left out instead of guessed. */
export function parsePrice(amount: string): number | undefined {
  const match = amount.match(/^\s*R\$\s*(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{2}))?\s*$/);
  return match ? Number(`${match[1].replaceAll(".", "")}.${match[2] ?? "00"}`) : undefined;
}

export function trackEvent(event: TrackingEvent): void {
  if (typeof window === "undefined" || readConsent() !== "accepted") return;
  try {
    window.dataLayer ??= [];
    const { name, ...payload } = event;
    const params = { ...PAGE_CONTEXT[window.location.pathname], ...payload };
    window.dataLayer.push({ event: name, ...params });
    window.gtag?.("event", name, params);
  } catch {
    // Analytics is optional and must never block a user action.
  }
}
