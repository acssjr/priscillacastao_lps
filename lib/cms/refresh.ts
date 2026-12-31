import { revalidatePath } from "next/cache";

/** /links, /catalogo, /agendar and the privacy page are kept ready-made. After something is saved in the panel, each one is redone on its next visit. */
export function refreshSite() {
  revalidatePath("/", "layout");
}
