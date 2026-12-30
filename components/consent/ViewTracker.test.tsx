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

it("reports a catalog detail only when it opens", () => {
  render(<main><details data-track-detail="aula-dupla" data-testid="d" /><ViewTracker pathname="/catalogo" /></main>);
  const details = screen.getByTestId<HTMLDetailsElement>("d");
  details.open = true;
  fireEvent(details, new Event("toggle"));
  details.open = false;
  fireEvent(details, new Event("toggle"));
  expect(window.dataLayer).toEqual([expect.objectContaining({ event: "detail_open", detail: "aula-dupla" })]);
});
