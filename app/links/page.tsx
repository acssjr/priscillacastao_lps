import { Credit } from "@/components/credit/Credit";
import type { Metadata, Viewport } from "next";
import Image from "next/image";
import brand from "@/components/brand/brand.module.css";
import { saans } from "@/components/brand/fonts";
import { ChevronRight, WhatsAppIcon } from "@/components/brand/Icons";
import { Photo } from "@/components/brand/Photo";
import { FeedbackLink } from "@/components/navigation/FeedbackLink";
import { bioContact } from "@/content/catalog-contact";
import { shortPrice, type TrackingEvent } from "@/lib/analytics";
import { DEFAULT_BOOKING_SETTINGS } from "@/lib/booking-settings";
import { getBookingSettings } from "@/lib/scheduling-service";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import styles from "./links.module.css";

// Redone when something is saved in the panel (refreshSite). The hour only covers what changes outside of it.
export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Priscilla Castão | Meus links",
  description: "Aulas de forró com Priscilla Castão em Salvador: valores, contato e trajetória.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Priscilla Castão | Meus links",
    description: "Aulas de forró em Salvador: valores, contato e trajetória.",
    url: "/links", type: "website", locale: "pt_BR", siteName: "Priscilla Castão",
    images: [{ url: "/images/priscilla-catalogo-retrato.webp", width: 1000, height: 966, alt: "Priscilla Castão, professora de forró" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#2b170e" };

type BioLink = Extract<TrackingEvent, { name: "bio_link_click" }>["link_id"];
const opened = (link_id: BioLink): TrackingEvent[] => [{ name: "bio_link_click", link_id }];

const paths: Array<{ id: BioLink; href: string; label: string }> = [
  { id: "comecar", href: "/", label: "Nunca dancei forró" },
  { id: "ja_danca", href: "/evolua-no-forro", label: "Já danço e quero melhorar" },
  { id: "roots", href: "/forro-roots", label: "Quero aprender roots" },
  { id: "trajetoria", href: "/#sobre", label: "Minha trajetória" },
];

export default async function LinksPage() {
  const contact = await getBookingSettings({ readyMade: true });
  // A message written in the panel wins over the default one.
  const message = contact.inquiryMessage === DEFAULT_BOOKING_SETTINGS.inquiryMessage ? bioContact.message : contact.inquiryMessage;

  return <main id="conteudo" className={`${saans.className} ${brand.page} ${styles.bio}`}>
    <div className={styles.portrait}>
      <Photo priority alt="Priscilla Castão sorrindo em frente a um vitral" phone={{ src: "/images/priscilla-catalogo-retrato.webp", width: 1000, height: 966, sizes: "(min-width: 900px) 60vw, 110vw" }} />
      <h1>
        {/* eslint-disable-next-line @next/next/no-img-element -- vector logo */}
        <img src="/brand/logo-professora-horizontal.svg" width={1887} height={382} alt="Priscilla Castão, professora de forró" />
      </h1>
    </div>
    <div className={`${styles.paths} ${brand.edge}`}>
      <FeedbackLink href="/catalogo" tracking={opened("catalogo")} feedback="Abrindo o catálogo de aulas…" prefetch className={styles.catalog} data-catalog-enter>
        <div><h2>Aulas e valores</h2><p>A partir de {shortPrice(contact.catalogPrices.individualSingle)}, em Salvador.</p></div>
        <Image src="/images/marca/figura-duas.webp" alt="" width={376} height={620} sizes="150px" quality={85} loading="eager" />
      </FeedbackLink>
      <FeedbackLink href={buildWhatsAppUrl(contact.whatsappPhone, message)} tracking={[{ name: "whatsapp_click", placement: "bio_card", offer: "a-definir" }]} target="_blank" rel="noopener noreferrer" feedback="Abrindo o WhatsApp…" className={`${brand.button} ${styles.book}`} data-catalog-enter><WhatsAppIcon />{bioContact.label}</FeedbackLink>
      <nav className={styles.choices} aria-label="Páginas" data-catalog-enter>
        <h2>Por onde você quer começar?</h2>
        <ul>{paths.map((path) => <li key={path.id}><FeedbackLink href={path.href} tracking={opened(path.id)} feedback="Abrindo a página…"><span>{path.label}</span><ChevronRight /></FeedbackLink></li>)}</ul>
      </nav>
      <footer className={styles.footer}><FeedbackLink href={contact.instagramUrl} tracking={opened("instagram")} feedback="Abrindo o Instagram…" target="_blank" rel="noopener noreferrer">Voltar ao Instagram</FeedbackLink><Credit linked tone="light" /></footer>
    </div>
  </main>;
}
