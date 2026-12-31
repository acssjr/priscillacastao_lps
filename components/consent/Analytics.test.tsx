import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { trackEvent } from "@/lib/analytics";
import { writeConsent } from "@/lib/consent";
import { Analytics } from "./Analytics";

let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));
vi.mock("next/script", () => ({ default: ({ src }: { src: string }) => <span data-testid="ga" data-src={src} /> }));

const HOST = "priscillacastao.com.br";
const ads = vi.hoisted(() => ({ ADS_CONVERSION: undefined as { id: string; whatsapp: string } | undefined }));
vi.mock("@/lib/google-ads", () => ads);

beforeEach(() => {
  pathname = "/";
  ads.ADS_CONVERSION = undefined;
  localStorage.clear();
  delete window.dataLayer;
  delete window.gtag;
});

it("loads nothing until the visitor accepts", async () => {
  render(<Analytics hostname={HOST} />);
  expect(screen.queryByTestId("ga")).toBeNull();
  expect(window.gtag).toBeUndefined();
  await userEvent.click(screen.getByRole("button", { name: "Aceitar" }));
  expect(screen.getByTestId("ga")).toHaveAttribute("data-src", expect.stringContaining("G-89NF5VV9NW"));
  expect(screen.queryByRole("button", { name: "Aceitar" })).toBeNull();

  trackEvent({ name: "whatsapp_click", placement: "hero", offer: "individual" });
  // gtag.js ignores plain arrays: every queued command must be an `arguments` object.
  const queued = window.dataLayer!.filter((entry) => Object.prototype.toString.call(entry) === "[object Arguments]");
  const sent = queued.map((entry) => Array.from(entry as unknown as ArrayLike<unknown>));
  expect(sent).toContainEqual(["event", "whatsapp_click", { page_type: "landing", audience: "iniciante", placement: "hero", offer: "individual" }]);
});

it("keeps ads denied while there is no ads account", async () => {
  writeConsent("accepted");
  render(<Analytics hostname={HOST} />);
  const sent = window.dataLayer!.map((entry) => Array.from(entry as unknown as ArrayLike<unknown>));
  expect(sent).toContainEqual(["consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" }]);
  expect(sent).toContainEqual(["config", "G-89NF5VV9NW", expect.objectContaining({ allow_google_signals: false, allow_ad_personalization_signals: false })]);
});

it("keeps the campaign of the first page when the visitor accepts later", async () => {
  vi.resetModules();
  window.history.replaceState(null, "", "/?utm_source=instagram&utm_medium=bio&utm_campaign=link_bio");
  const { Analytics: Fresh } = await import("./Analytics");
  const view = render(<Fresh hostname={HOST} />);
  window.history.replaceState(null, "", "/");
  pathname = "/catalogo";
  view.rerender(<Fresh hostname={HOST} />);
  await userEvent.click(screen.getByRole("button", { name: "Aceitar" }));
  const config = window.dataLayer!.map((entry) => Array.from(entry as unknown as ArrayLike<unknown>)).find(([command]) => command === "config");
  expect(config?.[2]).toMatchObject({ campaign_source: "instagram", campaign_medium: "bio", campaign_name: "link_bio" });
});

it("measures ad results after the acceptance, without personalized ads", async () => {
  vi.resetModules();
  ads.ADS_CONVERSION = { id: "AW-1", whatsapp: "AW-1/abc" };
  window.history.replaceState(null, "", "/?gclid=clique-1");
  const { Analytics: Fresh } = await import("./Analytics");
  const { trackEvent: track } = await import("@/lib/analytics");
  const view = render(<Fresh hostname={HOST} />);
  window.history.replaceState(null, "", "/catalogo");
  pathname = "/catalogo";
  view.rerender(<Fresh hostname={HOST} />);
  await userEvent.click(screen.getByRole("button", { name: "Aceitar" }));
  // The click that paid for the visit is back in the address before Google reads it.
  expect(window.location.search).toBe("?gclid=clique-1");
  track({ name: "whatsapp_click", placement: "catalog_help", offer: "ajuda-para-escolher" });
  track({ name: "section_view", section: "formatos" });
  const sent = window.dataLayer!.map((entry) => Array.from(entry as unknown as ArrayLike<unknown>));
  expect(sent).toContainEqual(["consent", "default", { analytics_storage: "granted", ad_storage: "granted", ad_user_data: "granted", ad_personalization: "denied" }]);
  expect(sent).toContainEqual(["config", "AW-1", { allow_ad_personalization_signals: false }]);
  expect(sent.filter(([, name]) => name === "conversion")).toEqual([["event", "conversion", { send_to: "AW-1/abc" }]]);
  window.history.replaceState(null, "", "/");
});

it("keeps measurement off after a refusal", async () => {
  render(<Analytics hostname={HOST} />);
  await userEvent.click(screen.getByRole("button", { name: "Recusar" }));
  expect(screen.queryByTestId("ga")).toBeNull();
  expect(window.gtag).toBeUndefined();
});

it("does not send data from previews or localhost", () => {
  writeConsent("accepted");
  render(<Analytics hostname="localhost" />);
  expect(screen.queryByTestId("ga")).toBeNull();
});

it.each([
  ["/admin", HOST],
  ["/agendar", HOST],
  ["/proposta-priscilla", HOST],
  ["/", "agendamento-priscilla.vercel.app"],
])("stays out of %s on %s", (path, host) => {
  pathname = path;
  const view = render(<Analytics hostname={host} />);
  expect(screen.queryByRole("button", { name: "Aceitar" })).toBeNull();
  view.unmount();

  writeConsent("accepted");
  render(<Analytics hostname={host} />);
  expect(screen.queryByTestId("ga")).toBeNull();
});

it("switches a loaded tag off when the visitor moves to booking", () => {
  writeConsent("accepted");
  const view = render(<Analytics hostname={HOST} />);
  expect(Reflect.get(window, "ga-disable-G-89NF5VV9NW")).toBe(false);
  pathname = "/agendar";
  view.rerender(<Analytics hostname={HOST} />);
  expect(Reflect.get(window, "ga-disable-G-89NF5VV9NW")).toBe(true);
});

it("measures bio subdomain root and links privacy notice to the main domain", async () => {
  render(<Analytics hostname="bio.priscillacastao.com.br" />);
  const privacyLink = screen.getByRole("link", { name: "Privacidade" });
  expect(privacyLink).toHaveAttribute("href", "https://priscillacastao.com.br/politica-de-privacidade");
  await userEvent.click(screen.getByRole("button", { name: "Aceitar" }));
  expect(screen.getByTestId("ga")).toHaveAttribute("data-src", expect.stringContaining("G-89NF5VV9NW"));
});
