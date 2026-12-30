import type { Metadata } from "next";
import Image from "next/image";
import localFont from "next/font/local";
import { buildProfileLinks } from "@/content/profile-links";
import { resolvePublicContact } from "@/lib/cms/public";
import styles from "./page.module.css";
import { Entrance } from "./Entrance";
import type { TrackingEvent } from "@/lib/analytics";
import { FeedbackLink } from "@/components/navigation/FeedbackLink";
import beam from "@/components/ui/WhatsAppLink.module.css";

const saans = localFont({
  src: [
    { path: "./fonts/Saans-TRIAL-Regular.woff2", weight: "400" },
    { path: "./fonts/Saans-TRIAL-Bold.woff2", weight: "700" },
  ], display: "swap",
});

export const metadata: Metadata = {
  title: "Priscilla Castão | Meus links",
  description: "Aulas, portfólio e trajetória de Priscilla Castão.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Priscilla Castão | Meus links",
    description: "Catálogo de aulas, contato e trajetória de Priscilla Castão.",
    url: "/links", type: "website", locale: "pt_BR", siteName: "Priscilla Castão",
    images: [{ url: "/images/priscilla-catalogo-retrato.webp", width: 1000, height: 966, alt: "Priscilla Castão, professora de forró" }],
  },
  twitter: { card: "summary_large_image" },
};

function Arrow({ down = false }: { down?: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={down ? "M5 12h14m-6-6 6 6-6 6" : "M6 18 18 6M6 6h12v12"} /></svg>;
}

function HoverBeam() {
  return <span className={`${beam.rim} ${styles.hoverBeam}`} aria-hidden="true" />;
}

export default async function LinksPage() {
  const contact = await resolvePublicContact();
  const links = buildProfileLinks({
    phone: contact.whatsappPhone,
    instagram: contact.instagramUrl,
    inquiryMessage: contact.inquiryMessage,
  });

  const bio = (link_id: Extract<TrackingEvent, { name: "bio_link_click" }>["link_id"]): TrackingEvent[] => [{ name: "bio_link_click", link_id }];
  const cards: Array<{ title: string; action: string; href: string; kind: string; external: boolean; tracking: TrackingEvent[] }> = [
    { title: "Aulas e Cursos", action: "Já sabe o que procura? Agende a sua aula comigo", href: links.whatsapp, kind: "aulas", external: true, tracking: [{ name: "whatsapp_click", placement: "bio_card", offer: "a-definir" }] },
    { title: "Meu portfólio", action: "Conheça mais da minha dança", href: links.portfolio || "/#aulas", kind: "portfolio", external: false, tracking: bio("portfolio") },
    { title: "Minha trajetória", action: "Conheça minha história", href: links.release || "/#sobre", kind: "trajectory", external: false, tracking: bio("trajetoria") },
    { title: "A dança continua", action: "Volte ao Instagram", href: links.instagram, kind: "instagram", external: true, tracking: bio("instagram") },
  ];

  return <main id="conteudo" className={`${saans.className} ${styles.page}`}>
    <Entrance />
    <noscript><style>{`.${styles.entrance}{display:none!important}`}</style></noscript>
    <div className={styles.pageWatermark} aria-hidden="true" />
    <div className={styles.canvas}>
      <header className={styles.topbar}>
        <span className={styles.brandMark} aria-hidden="true" />
      </header>

      <div className={styles.composition}>
        <section className={styles.portraitPanel} aria-label="Priscilla Castão, professora de forró">
          <Image src="/images/priscilla-catalogo-retrato.webp" alt="Priscilla Castão sorrindo em frente a um vitral" fill sizes="(min-width: 1360px) 664px, (min-width: 1024px) calc((100vw - 104px) * .5283), (min-width: 720px) 672px, calc(100vw - 32px)" fetchPriority="high" loading="eager" className={styles.mainPhoto} />
          <div className={styles.photoVeil} />
          <div className={styles.signature}>
            <h1><span className={styles.srOnly}>Priscilla Castão</span><span className={styles.logo} aria-hidden="true" /></h1>
            <FeedbackLink href={links.catalog} tracking={bio("catalogo")} feedback="Abrindo o catálogo de aulas…" prefetch className={styles.heroAction}><HoverBeam />Conheça as aulas <Arrow /></FeedbackLink>
          </div>
          <p className={styles.linksHint}>Veja todos os meus links</p>
        </section>

        <span className={styles.notchButton} aria-hidden="true"><Arrow down /></span>

        <nav id="links-rapidos" tabIndex={-1} className={styles.cardStack} aria-label="Links da Priscilla">
          {cards.map(card => <FeedbackLink key={card.kind} href={card.href} tracking={card.tracking} feedback={card.kind === "aulas" ? "Abrindo o WhatsApp…" : card.kind === "instagram" ? "Abrindo o Instagram…" : "Abrindo a página…"} target={card.external ? "_blank" : undefined} rel={card.external ? "noopener noreferrer" : undefined} className={`${styles.card} ${styles[card.kind]}`}>
            <HoverBeam />
            <span className={styles.cardWatermark} aria-hidden="true" />
            <div className={styles.cardVeil} />
            <div className={styles.cardText}><h2>{card.title}</h2><span>{card.action}</span></div>
          </FeedbackLink>)}
        </nav>
      </div>
      <footer className={styles.footer} aria-label="Rodapé">
        <span className={styles.footerBrand} role="img" aria-label="Priscilla Castão" />
        <p>Forró universitário, roots e dança híbrida.</p>
      </footer>
    </div>
  </main>;
}
