import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authorizations } from "@/content/landing-pages/authorizations";
import { getCampaign, type CampaignId } from "@/content/landing-pages/registry";
import { DEFAULT_CATALOG_PRICES } from "@/lib/booking-settings";
import { writeConsent } from "@/lib/consent";
import { LandingPage } from "./LandingPage";

vi.mock("next/font/local", () => ({ default: () => ({ className: "saans" }) }));

const ids: CampaignId[] = ["forro-do-zero", "forro-evolucao", "forro-roots"];
const nobody = { nandaLesson: false, nanda: false, gibson: false, bruno: false, partner: false };
const prices = { ...DEFAULT_CATALOG_PRICES, individualSingle: "R$ 131,00", individualPackage: "R$ 477,50", dupla: "R$ 222,00" };
const show = (id: CampaignId, allowed = authorizations) => render(<LandingPage campaign={getCampaign(id)} phone="5500900000000" prices={prices} allowed={allowed} />);
const messages = () => screen.getAllByRole("link", { hidden: true }).map((link) => (link as HTMLAnchorElement).href).filter((href) => href.startsWith("https://wa.me/")).map((href) => new URL(href).searchParams.get("text")!);
const text = () => document.querySelector("main")!.textContent!;

beforeEach(() => {
  class Observer { observe() {} unobserve() {} disconnect() {} }
  vi.stubGlobal("IntersectionObserver", Observer);
  vi.stubGlobal("ResizeObserver", Observer);
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener() {}, removeEventListener() {} });
  HTMLMediaElement.prototype.pause = vi.fn();
  localStorage.clear();
  window.dataLayer = [];
});

describe.each(ids)("%s", (id) => {
  it("shows the panel prices in the cards, the questions and the messages", () => {
    show(id);
    expect(within(document.getElementById("aulas")!).getByText("R$ 131")).toBeInTheDocument();
    expect(document.getElementById("duvidas")!.textContent).toContain("R$\u00a0477,50");
    expect(messages().some((message) => message.includes("R$\u00a0222"))).toBe(true);
    expect(text() + messages().join()).not.toMatch(/\{\w+\}|R\$\s?(120|215|439)/);
  });

  it("gives each button its own message, without exposing shyness", () => {
    show(id);
    const all = messages();
    expect(all.length).toBeGreaterThan(9);
    expect(new Set(all).size).toBe(all.length);
    expect(all.join()).not.toMatch(/vergonha/i);
  });

  it("says that nobody needs a partner and that both roles are taught", () => {
    show(id);
    expect(document.getElementById("inicio")!.textContent).toContain("Pode vir sem par: eu ensino a conduzir e a ser conduzido.");
  });

  it("leaves no trace of people who did not agree", () => {
    show(id, nobody);
    expect(text()).not.toMatch(/Nanda|Gibson|Bruno/);
    expect(document.getElementById("depoimentos")).toBeNull();
    expect(document.getElementById("primeira-aula")).toBeNull();
    expect(screen.getAllByRole("tab")).toHaveLength(4);
  });
});

it("explains the class in steps only where Priscilla confirmed them", () => {
  const steps = (id: CampaignId) => { const { unmount } = show(id); const found = screen.queryByRole("heading", { name: "Como é a sua aula" }); unmount(); return Boolean(found); };
  expect(ids.map(steps)).toEqual([false, true, false]);
});

it("tells Bruno's comment once: inside the answer for beginners, in the pile elsewhere", () => {
  for (const id of ids) {
    const { unmount } = show(id);
    expect(screen.getAllByText(/TRANSFERÊNCIA DE PESO/)).toHaveLength(1);
    expect(document.getElementById("depoimentos")!.textContent!.includes("Bruno")).toBe(id !== "forro-do-zero");
    unmount();
  }
});

it("moves between the doubts with the keyboard and reports which one was opened", async () => {
  writeConsent("accepted");
  show("forro-do-zero");
  screen.getByRole("tab", { name: "Nunca dancei." }).focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("tab", { name: "Tenho vergonha." })).toHaveFocus();
  expect(screen.getByRole("tab", { name: "Tenho vergonha." })).toHaveAttribute("aria-selected", "true");
  expect(window.dataLayer).toContainEqual(expect.objectContaining({ event: "detail_open", detail: "objecao-2" }));
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(screen.getByRole("tab", { name: "Não pego os passos." })).toHaveFocus();
});

it("measures a WhatsApp click with its place, offer and price", async () => {
  writeConsent("accepted");
  show("forro-do-zero");
  const link = screen.getByRole("link", { name: "A gente vem em dupla" });
  link.addEventListener("click", (event) => event.preventDefault());
  await userEvent.click(link);
  expect(window.dataLayer).toContainEqual(expect.objectContaining({ event: "whatsapp_click", placement: "format", offer: "dupla", offer_price: 222 }));
});

it("brings one comment at a time and announces it", async () => {
  show("forro-roots");
  await userEvent.click(screen.getByRole("button", { name: "Próximo comentário" }));
  expect(screen.getByText(/^Comentário 2 de 3: Se no on já dá pra aprender/)).toBeInTheDocument();
  expect(document.querySelectorAll('#depoimentos figure[aria-hidden="false"]')).toHaveLength(1);
});

it("does not repeat what Nanda wrote when her comment is not authorised", () => {
  show("forro-roots", { ...authorizations, nanda: false });
  expect(document.body.textContent).not.toMatch(/colocou em prática no baile/);
});

it("shows Priscilla alone when the dance partner is not authorised", () => {
  for (const id of ["forro-do-zero", "forro-evolucao", "forro-roots"] as const) {
    const { container, unmount } = show(id, { ...authorizations, partner: false });
    const alt = container.querySelector("#metodo img")!.getAttribute("alt")!;
    expect(alt).not.toMatch(/em dupla/);
    expect([...container.querySelectorAll("#inicio img, #sobre img")].map((photo) => photo.getAttribute("alt"))).not.toContain(alt);
    unmount();
  }
});

it("has no way out of the site other than WhatsApp", () => {
  for (const id of ["forro-do-zero", "forro-evolucao", "forro-roots"] as const) {
    const { container, unmount } = show(id);
    expect([...container.querySelectorAll("a")].map((link) => link.getAttribute("href")!).filter((href) => /^https?:/.test(href) && !href.startsWith("https://wa.me/"))).toEqual([]);
    unmount();
  }
});
