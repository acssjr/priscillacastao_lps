import brand from "@/components/brand/brand.module.css";
import { WhatsAppIcon } from "@/components/brand/Icons";
import { CmsText } from "@/components/cms/edit-context";
import { FeedbackLink } from "@/components/navigation/FeedbackLink";
import { fillPrices } from "@/content/landing-pages/prices";
import type { TrackingEvent } from "@/lib/analytics";
import type { CatalogPricingSettings } from "@/lib/booking-settings";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export type ContactText = { cta: string; message: string };
export type ContactContext = { phone: string; prices: CatalogPricingSettings };

/** While someone edits in the panel the message can be empty for a moment. */
export const contactUrl = ({ phone, prices }: ContactContext, message: string) => buildWhatsAppUrl(phone, fillPrices(message, prices).trim() || "Oi, Priscilla!");

type Props = { context: ContactContext; content: ContactText; field: string; tracking: Omit<Extract<TrackingEvent, { name: "whatsapp_click" }>, "name">; className?: string; plain?: boolean };

export function Contact({ context, content, field, tracking, className = brand.button, plain = false }: Props) {
  return <FeedbackLink href={contactUrl(context, content.message)} tracking={[{ name: "whatsapp_click", ...tracking }]} target="_blank" rel="noopener noreferrer" feedback="Abrindo o WhatsApp…" className={className}>
    {!plain && <WhatsAppIcon />}<CmsText field={`${field}.cta`} value={content.cta} />
  </FeedbackLink>;
}
