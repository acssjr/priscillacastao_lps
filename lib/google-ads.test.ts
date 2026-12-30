import { expect, it } from "vitest";
import { resolveAdsConversion } from "./google-ads";

it("builds the conversion address from the id and the label", () => {
  expect(resolveAdsConversion("AW-123456789", "AbC-d_12")).toEqual({ id: "AW-123456789", whatsapp: "AW-123456789/AbC-d_12" });
});

it.each([[undefined, undefined], ["AW-123", ""], ["123", "abc"], ["AW-123", "a b"]])("stays off with %s and %s", (id, label) => {
  expect(resolveAdsConversion(id ?? "", label ?? "")).toBeUndefined();
});
