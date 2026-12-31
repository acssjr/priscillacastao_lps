import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { writeConsent } from "@/lib/consent";
import { ViewTracker } from "./ViewTracker";

let report: (target: Element, isIntersecting: boolean) => void;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: IntersectionObserverCallback) {
      report = (target, isIntersecting) => callback([{ target, isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  localStorage.clear();
  writeConsent("accepted");
  window.dataLayer = [];
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("counts what stays on screen, not what is scrolled past", () => {
  render(<main><section id="formatos" data-testid="s" /><ViewTracker pathname="/catalogo" /></main>);
  const section = screen.getByTestId("s");
  report(section, true);
  act(() => { vi.advanceTimersByTime(400); });
  report(section, false);
  act(() => { vi.advanceTimersByTime(2000); });
  expect(window.dataLayer).toEqual([]);

  report(section, true);
  act(() => { vi.advanceTimersByTime(1000); });
  expect(window.dataLayer).toEqual([expect.objectContaining({ event: "section_view", section: "formatos" })]);
});

it("reports each option of a card separately, with the offer used in the funnel", () => {
  const items = [{ item_id: "aula-individual-1" }, { item_id: "aula-individual-4" }];
  render(<main><div data-track-items={JSON.stringify(items)} data-testid="c" /><ViewTracker pathname="/catalogo" /></main>);
  report(screen.getByTestId("c"), true);
  act(() => { vi.advanceTimersByTime(1000); });
  expect(window.dataLayer).toEqual(items.map((item) => expect.objectContaining({ event: "view_item", offer: item.item_id, items: [item] })));
});

it("reports a catalog detail only when it opens", () => {
  render(<main><details data-track-detail="aula-dupla" data-testid="d" /><ViewTracker pathname="/catalogo" /></main>);
  const details = screen.getByTestId<HTMLDetailsElement>("d");
  details.open = true;
  fireEvent(details, new Event("toggle"));
  details.open = false;
  fireEvent(details, new Event("toggle"));
  expect(window.dataLayer).toEqual([expect.objectContaining({ event: "detail_open", detail: "aula-dupla" })]);
});

it("reports a landing question with its text when it opens", () => {
  render(<main><details data-track-question="Preciso levar um par?" data-testid="q" /><ViewTracker pathname="/" /></main>);
  const details = screen.getByTestId<HTMLDetailsElement>("q");
  details.open = true;
  fireEvent(details, new Event("toggle"));
  expect(window.dataLayer).toEqual([expect.objectContaining({ event: "faq_open", question: "Preciso levar um par?" })]);
});

it("ignores a detail that is born open until someone reopens it", () => {
  render(<main><details open data-track-detail="duvida-par" data-testid="d" /><ViewTracker pathname="/catalogo" /></main>);
  const details = screen.getByTestId<HTMLDetailsElement>("d");
  fireEvent(details, new Event("toggle"));
  expect(window.dataLayer).toEqual([]);
  for (const open of [false, true]) {
    details.open = open;
    fireEvent(details, new Event("toggle"));
  }
  expect(window.dataLayer).toEqual([expect.objectContaining({ event: "detail_open", detail: "duvida-par" })]);
});
