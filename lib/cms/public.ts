import type { CampaignId } from "@/content/landing-pages/registry";
import type { LandingCampaign } from "@/content/landing-pages/schema";
import { publicContent } from "./store";

export async function publishedCampaign(id: CampaignId): Promise<LandingCampaign> {
  return (await publicContent())[id];
}
