import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { trackEvent } from "@/lib/analytics";
import { writeConsent } from "@/lib/consent";
import { Analytics } from "./Analytics";

let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));
vi.mock("next/script", () => ({ default: ({ src }: { src: string }) => <span data-testid="ga" data-src={src} /> }));

const HOST = "priscillacastao-lps.vercel.app";

beforeEach(() => {
  pathname = "/";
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
  expect(sent).toContainEqual(["event", "whatsapp_click", { placement: "hero", offer: "individual" }]);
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
