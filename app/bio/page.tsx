import type { Metadata, Viewport } from "next";
import { renderBioView } from "@/app/links/BioView";
import { BIO_HOST, MAIN_SITE_ORIGIN } from "@/lib/google-analytics";

// Redone when something is saved in the panel (refreshSite). The hour only covers what changes outside of it.
export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Priscilla Castão | Meus links",
  description: "Aulas de forró com Priscilla Castão em Salvador: valores, contato e trajetória.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Priscilla Castão | Meus links",
    description: "Aulas de forró em Salvador: valores, contato e trajetória.",
    url: `https://${BIO_HOST}`, type: "website", locale: "pt_BR", siteName: "Priscilla Castão",
    images: [{ url: "/images/priscilla-catalogo-retrato.webp", width: 1000, height: 966, alt: "Priscilla Castão, professora de forró" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#2b170e" };

export default async function BioPage() {
  return renderBioView(MAIN_SITE_ORIGIN);
}
