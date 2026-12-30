import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONSENT_KEY, readConsent, writeConsent } from "./consent";

describe("consent storage", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("round-trips accepted and rejected choices", () => {
    writeConsent("accepted");
    expect(readConsent()).toBe("accepted");
    writeConsent("rejected");
    expect(readConsent()).toBe("rejected");
  });

  it("treats an unknown stored value as no choice", () => {
    localStorage.setItem(CONSENT_KEY, "maybe");
    expect(readConsent()).toBeNull();
  });

  it("keeps tracking disabled when storage cannot be read", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(readConsent()).toBeNull();
  });

  it("still obeys the answer, only for this visit, when nothing can be stored", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    const changed = vi.fn();
    window.addEventListener("tracking-consent-change", changed, { once: true });
    writeConsent("rejected");
    expect(changed).toHaveBeenCalledOnce();
    expect(readConsent()).toBe("rejected");
  });
});
