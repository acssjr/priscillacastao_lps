// Both come from the "Clique no WhatsApp" conversion in Google Ads and end up in the page: they are not secrets.
// Without them the site only measures with Google Analytics.
export type AdsConversion = { id: string; whatsapp: string };

export function resolveAdsConversion(id = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID, label = process.env.NEXT_PUBLIC_GOOGLE_ADS_WHATSAPP_LABEL): AdsConversion | undefined {
  const account = id?.trim() ?? "";
  const conversion = label?.trim() ?? "";
  return /^AW-\d+$/.test(account) && /^[\w-]+$/.test(conversion) ? { id: account, whatsapp: `${account}/${conversion}` } : undefined;
}

export const ADS_CONVERSION = resolveAdsConversion();
