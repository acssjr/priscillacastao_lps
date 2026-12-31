import { beforeEach, describe, expect, it } from "vitest";
import { parsePrice, resolvePageContext, trackEvent } from "./analytics";
import { writeConsent } from "./consent";

describe("trackEvent", () => {
  beforeEach(() => {
    document.body.innerHTML = '<main data-campaign="forro-do-zero"></main>';
    localStorage.clear();
    window.dataLayer = [];
  });

  it("does not track before consent", () => {
    trackEvent({ name: "whatsapp_click", placement: "hero", offer: "individual" });
    expect(window.dataLayer).toEqual([]);
  });

  it("pushes an event with its page context after consent", () => {
    writeConsent("accepted");
    trackEvent({ name: "whatsapp_click", placement: "hero", offer: "individual" });
    expect(window.dataLayer).toEqual([
      { event: "whatsapp_click", page_type: "landing", audience: "iniciante", placement: "hero", offer: "individual" },
    ]);
  });

  it("never includes message, name or phone fields in an event", () => {
    writeConsent("accepted");
    trackEvent({ name: "proof_open", source: "instagram" });
    expect(JSON.stringify(window.dataLayer)).not.toMatch(/message|name|phone|5500900000000/i);
  });
});

it.each([
  ["R$ 120,00", 120],
  ["R$ 439,90", 439.9],
  ["R$ 397", 397],
  ["R$ 1.250,00", 1250],
  ["A combinar", undefined],
  ["R$ 120 a R$ 150", undefined],
])("reads the panel price %s", (text, value) => {
  expect(parsePrice(text)).toBe(value);
});

it("maps bio subdomain root and /bio to the bio page context", () => {
  expect(resolvePageContext("/", "bio.priscillacastao.com.br")).toEqual({ page_type: "bio" });
  expect(resolvePageContext("/bio")).toEqual({ page_type: "bio" });
  expect(resolvePageContext("/", "priscillacastao.com.br")).toEqual({ page_type: "landing", audience: "iniciante" });
});
