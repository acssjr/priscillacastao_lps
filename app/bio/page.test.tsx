import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_BOOKING_SETTINGS } from "@/lib/booking-settings";

vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "" }) }));
vi.mock("@/lib/scheduling-service", () => ({
  getBookingSettings: vi.fn(async () => ({ ...DEFAULT_BOOKING_SETTINGS, whatsappPhone: "5500900000000" })),
}));

describe("BioPage and LinksPage links", () => {
  it("points /bio links to the main domain to avoid a loop on the subdomain root", async () => {
    const { default: BioPage } = await import("@/app/bio/page");
    const html = renderToStaticMarkup(await BioPage());

    expect(html).toContain('href="https://priscillacastao.com.br/"');
    expect(html).toContain('href="https://priscillacastao.com.br/#sobre"');
    expect(html).toContain('href="https://priscillacastao.com.br/catalogo"');
    expect(html).toContain('href="https://priscillacastao.com.br/evolua-no-forro"');
    expect(html).toContain('href="https://priscillacastao.com.br/forro-roots"');
    expect(html).not.toContain('href="/"');
    expect(html).toContain("data-credit");
    expect(html).toContain('href="https://www.antoniojr.com.br"');
  });

  it("keeps relative links on /links", async () => {
    const { default: LinksPage } = await import("@/app/links/page");
    const html = renderToStaticMarkup(await LinksPage());

    expect(html).toContain('href="/"');
    expect(html).toContain('href="/#sobre"');
    expect(html).toContain('href="/catalogo"');
    expect(html).toContain('href="/evolua-no-forro"');
    expect(html).toContain('href="/forro-roots"');
    expect(html).not.toContain('href="https://priscillacastao.com.br/catalogo"');
  });
});
