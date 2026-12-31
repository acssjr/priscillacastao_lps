import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";

vi.mock("@/lib/cms/auth", () => ({ authenticated: async () => true, sameOrigin: () => {} }));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "" }) }));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn(), prefetch: vi.fn(), refresh: vi.fn() }) }));

const NEW_PHONE = "5500911112222", NEW_INSTAGRAM = "https://www.instagram.com/perfil_novo/";

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("CMS_DATA_DIRECTORY", mkdtempSync(join(tmpdir(), "priscilla-contact-")));
  vi.stubEnv("DATABASE_URL", "");
  vi.stubEnv("NODE_ENV", "development");
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

const PAGES: Record<string, () => Promise<{ default: () => ReactElement | Promise<ReactElement> }>> = {
    "/": () => import("@/app/page"), "/evolua-no-forro": () => import("@/app/evolua-no-forro/page"), "/forro-roots": () => import("@/app/forro-roots/page"),
    "/links": () => import("@/app/links/page"), "/bio": () => import("@/app/bio/page"), "/catalogo": () => import("@/app/catalogo/page"), "/catalogo/estudos-cursos": () => import("@/app/catalogo/estudos-cursos/page"),
    "/politica-de-privacidade": () => import("@/app/politica-de-privacidade/page"), "/agendar": () => import("@/app/agendar/page"),
};
const html = async (path: string) => renderToStaticMarkup(await (await PAGES[path]()).default());

/** The phones each page sends people to. */
async function phones() {
  const found: Record<string, string[]> = {};
  for (const path of Object.keys(PAGES)) {
    found[path] = [...new Set([...(await html(path)).matchAll(/wa\.me\/(\d+)/g)].map((match) => match[1]))];
  }
  return found;
}

async function saveContact() {
  const { POST } = await import("@/app/api/admin/agendamentos/route");
  const { DEFAULT_BOOKING_SETTINGS } = await import("@/lib/booking-settings");
  const response = await POST(new Request("http://localhost/api/admin/agendamentos", { method: "POST", body: JSON.stringify({ action: "settings", settings: { ...DEFAULT_BOOKING_SETTINGS, whatsappPhone: NEW_PHONE, instagramUrl: NEW_INSTAGRAM } }) }));
  expect(response.status).toBe(200);
}

it("changes every page when the contact changes in the booking settings", async () => {
  const { mutateState } = await import("@/lib/cms/store");
  // A phone saved in a campaign by an older version has no say.
  await mutateState((state) => { for (const campaign of Object.values(state.published)) Object.assign(campaign.whatsapp, { phone: "5500933334444" }); });
  const before = await phones();
  await saveContact();
  const after = await phones();
  for (const path of Object.keys(before)) {
    if (path === "/agendar") continue;
    expect(before[path], path).toEqual(["5500900000000"]);
    expect(after[path], path).toEqual([NEW_PHONE]);
  }
  expect(revalidatePath).toHaveBeenCalledWith("/", "layout");

  for (const path of ["/links", "/bio", "/agendar"]) expect(await html(path), path).toContain(`href="${NEW_INSTAGRAM}"`);
}, 30_000);

it("uses the hosting variable when the database fails", async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("DATABASE_URL", "postgresql://user:password@localhost/unavailable");
  vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const { getBookingSettings } = await import("@/lib/scheduling-service");
  expect((await getBookingSettings()).whatsappPhone).toBe("5500900000000");
  // A page kept for an hour refuses the defaults, so the last good one stays; the build has none and accepts them.
  await expect(getBookingSettings({ readyMade: true })).rejects.toThrow();
  vi.stubEnv("NEXT_PHASE", "phase-production-build");
  expect((await getBookingSettings({ readyMade: true })).whatsappPhone).toBe("5500900000000");
  expect(log).toHaveBeenCalled();
});

it("stops a production build that has no number", async () => {
  const { default: config } = await import("@/next.config");
  const { PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER } = await import("next/constants");
  expect(() => config(PHASE_PRODUCTION_BUILD)).not.toThrow();
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP_PHONE", "");
  expect(() => config(PHASE_PRODUCTION_BUILD)).toThrow("NEXT_PUBLIC_WHATSAPP_PHONE");
  expect(() => config(PHASE_PRODUCTION_SERVER)).not.toThrow();
});

it("keeps phone numbers out of the code", () => {
  const files = ["app", "components", "content", "lib"].flatMap((folder) => readdirSync(folder, { recursive: true, encoding: "utf8" }).map((file) => join(folder, file)))
    .filter((file) => /\.(tsx?|jsx?|mjs|json|css|mdx?)$/.test(file) && !/\.test\.tsx?$/.test(file));
  expect(files.length).toBeGreaterThan(50);
  // Brazilian numbers, written together or formatted. The area code 00 does not exist, so it is free for examples.
  const phone = /(?<![\w.])(?:\+?55[\s-]?)?\(?[1-9]\d\)?[\s-]?9?\d{4}[\s-]\d{4}(?![\w.])|(?<![\w.])(?:55)?[1-9]\d9\d{8}(?![\w.])|wa\.me\/\d/;
  expect(files.filter((file) => phone.test(readFileSync(file, "utf8")))).toEqual([]);
});
