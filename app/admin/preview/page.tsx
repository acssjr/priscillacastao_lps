import { redirect } from "next/navigation";
import { currentUser } from "@/lib/cms/auth";
import { getBookingSettings } from "@/lib/scheduling-service";
import { readState } from "@/lib/cms/store";
import { campaignIds } from "@/lib/cms/catalog";
import { LivePreview } from "@/components/cms/live-preview";
export const dynamic = "force-dynamic";
export { metadata } from "../page";
export default async function PreviewPage({ searchParams }: { searchParams: Promise<{ campaign?: string; edit?: string }> }) {
  if (!await currentUser()) redirect("/admin");
  const { campaign, edit } = await searchParams;
  const id = campaignIds.find(id => id === campaign) || "forro-do-zero";
  const [state, { catalogPrices, whatsappPhone }] = await Promise.all([readState(), getBookingSettings()]);
  return <LivePreview initial={state.draft[id]} phone={whatsappPhone} prices={catalogPrices} editable={edit === "1"} />;
}
