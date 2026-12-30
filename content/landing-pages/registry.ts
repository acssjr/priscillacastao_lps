import { forroDoZeroCampaign } from "./forro-do-zero";
import { forroEvolucaoCampaign } from "./forro-evolucao";
import { forroRootsCampaign } from "./forro-roots";
import { pageContent } from "./page-content";
import type { LandingCampaign } from "./schema";

const campaigns = {
  "forro-do-zero": { ...forroDoZeroCampaign, ...pageContent["forro-do-zero"] },
  "forro-evolucao": { ...forroEvolucaoCampaign, ...pageContent["forro-evolucao"] },
  "forro-roots": { ...forroRootsCampaign, ...pageContent["forro-roots"] },
};

export type CampaignId = keyof typeof campaigns;

export function getCampaign(id: CampaignId): LandingCampaign {
  return campaigns[id];
}
