"use client";

import { useSyncExternalStore } from "react";
import { readConsent, type ConsentValue } from "@/lib/consent";

function subscribe(onChange: () => void) {
  window.addEventListener("tracking-consent-change", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("tracking-consent-change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** `undefined` while rendering on the server, `null` when the visitor has not chosen yet. */
export function useConsent(): ConsentValue | null | undefined {
  return useSyncExternalStore<ConsentValue | null | undefined>(subscribe, readConsent, () => undefined);
}
