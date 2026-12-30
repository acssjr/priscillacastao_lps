import { expect, it } from "vitest";
import { DEFAULT_CATALOG_PRICES } from "@/lib/booking-settings";
import { bioContact, buildCatalogContact, catalogHelp, catalogQuestion, catalogItemIds, contactTracking } from "./catalog-contact";

const contacts = catalogItemIds.map((id) => buildCatalogContact(id, DEFAULT_CATALOG_PRICES));

it("gives every option its own button and its own message", () => {
  const all = [...contacts, catalogHelp, catalogQuestion, bioContact];
  expect(new Set(all.map(({ label }) => label)).size).toBe(all.length);
  expect(new Set(all.map(({ message }) => message)).size).toBe(all.length);
});

it("quotes the price from the panel in the message and in the measurement", () => {
  const contact = buildCatalogContact("aula-dupla", { ...DEFAULT_CATALOG_PRICES, dupla: "R$ 230,00" });
  expect(contact.message).toContain("R$ 230,00");
  expect(contact.item.price).toBe(230);
});

it("never sends the message text to analytics", () => {
  for (const contact of contacts) expect(JSON.stringify(contactTracking(contact))).not.toContain("Oi, Priscilla");
});
