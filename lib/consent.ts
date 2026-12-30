// The number changes with what the notice asks for: an old answer does not cover the ads measurement.
export const CONSENT_KEY = "priscilla-tracking-consent-2";
export type ConsentValue = "accepted" | "rejected";

// The answer when the browser refuses to store it: valid until the page is closed.
let unsaved: ConsentValue | null = null;

export function readConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "rejected" ? value : unsaved;
  } catch {
    return unsaved;
  }
}

export function writeConsent(value: ConsentValue): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
    unsaved = null;
  } catch {
    unsaved = value;
  }
  window.dispatchEvent(new CustomEvent<ConsentValue>("tracking-consent-change", { detail: value }));
}
