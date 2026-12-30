import type { MetadataRoute } from "next";
import { DEFAULT_SITE_URL } from "@/lib/whatsapp";

/** Only what should show up in search: pages marked `noindex` stay out. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/evolua-no-forro", "/forro-roots"].map((path) => ({ url: `${DEFAULT_SITE_URL}${path}` }));
}
