import type { Metadata, Viewport } from "next";
import { LandingPage } from "@/components/landing/LandingPage";
import { landingMetadata } from "@/components/landing/metadata";
import { publishedCampaign } from "@/lib/cms/public";
import { getBookingSettings } from "@/lib/scheduling-service";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#2b170e" };

export async function generateMetadata(): Promise<Metadata> {
  return landingMetadata(await publishedCampaign("forro-evolucao"));
}

export default async function EvoluaNoForroPage() {
  const [campaign, { catalogPrices, whatsappPhone }] = await Promise.all([publishedCampaign("forro-evolucao"), getBookingSettings()]);
  return <LandingPage campaign={campaign} phone={whatsappPhone} prices={catalogPrices} />;
}
