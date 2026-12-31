import type { Metadata } from "next";
import type { LandingCampaign } from "@/content/landing-pages/schema";

export function landingMetadata({ route, search, opening }: LandingCampaign): Metadata {
  const { title, description, ogAlt } = search;
  return {
    title, description, alternates: { canonical: route },
    openGraph: { title, description, url: route, type: "website", locale: "pt_BR", siteName: "Priscilla Castão", images: [{ url: opening.image.src, alt: ogAlt }] },
  };
}
