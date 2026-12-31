import type { CatalogPricingSettings } from "@/lib/booking-settings";
import { shortPrice } from "@/lib/analytics";

const TOKENS = { individual: "individualSingle", pacote4: "individualPackage", dupla: "dupla", grupo4: "grupo" } as const satisfies Record<string, keyof CatalogPricingSettings>;
const pattern = new RegExp(`\\{(${Object.keys(TOKENS).join("|")})\\}`, "g");

/** Replaces {individual}, {pacote4}, {dupla} and {grupo4} with the prices of the panel. */
export function fillPrices(text: string, prices: CatalogPricingSettings): string {
  return text.replace(pattern, (_, token: keyof typeof TOKENS) => shortPrice(prices[TOKENS[token]]));
}

export const mentionsPrice = (text: string) => text.search(pattern) >= 0;
