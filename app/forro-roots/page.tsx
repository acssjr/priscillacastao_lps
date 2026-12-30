import type { Metadata, Viewport } from "next";
import { LandingPage } from "@/components/landing/LandingPage";
import { landingMetadata } from "@/components/landing/metadata";
import { publishedCampaign, resolvePublicContact } from "@/lib/cms/public";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#2b170e" };

export async function generateMetadata(): Promise<Metadata> {
  return landingMetadata(await publishedCampaign("forro-roots"));
}

export default async function ForroRootsPage() {
  const [campaign, { catalogPrices }] = await Promise.all([publishedCampaign("forro-roots"), resolvePublicContact()]);
  return <LandingPage campaign={campaign} prices={catalogPrices} />;
}
