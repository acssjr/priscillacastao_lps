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
  const sent = window.dataLayer!.map((entry) => Array.from(entry as unknown as ArrayLike<unknown>));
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
  render(<Analytics hostname={host} />);
  expect(screen.queryByRole("button", { name: "Aceitar" })).toBeNull();
  expect(screen.queryByTestId("ga")).toBeNull();
});
