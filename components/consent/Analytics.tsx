"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect } from "react";
import { writeConsent } from "@/lib/consent";
import { ADS_CONVERSION } from "@/lib/google-ads";
import { BIO_HOST, BOOKING_HOST, GA_MEASUREMENT_ID, isMeasuredHost, isMeasuredPath, MAIN_SITE_ORIGIN } from "@/lib/google-analytics";
import { ViewTracker } from "./ViewTracker";
import { useConsent } from "./useConsent";
import styles from "./consent.module.css";

// A visitor may accept only after leaving the page the ad or bio link opened, when the UTM is no longer in the address.
// Kept in memory only: nothing is stored before the consent.
let entrySearch: string | undefined;

/** Google reads the ad click from the address, so it goes back there when the visitor accepts on another page. */
function restoreAdClick() {
  const entry = new URLSearchParams(entrySearch);
  const url = new URL(window.location.href);
  for (const key of ["gclid", "gbraid", "wbraid"]) {
    const value = entry.get(key);
    if (value && !url.searchParams.has(key)) url.searchParams.set(key, value);
  }
  if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
}

function entryCampaign() {
  const utm = new URLSearchParams(entrySearch);
  const fields = { campaign_source: "utm_source", campaign_medium: "utm_medium", campaign_name: "utm_campaign", campaign_content: "utm_content", campaign_term: "utm_term" };
  return Object.fromEntries(Object.entries(fields).flatMap(([field, key]) => {
    const value = utm.get(key)?.trim().slice(0, 100);
    return value ? [[field, value]] : [];
  }));
}

export function Analytics({ hostname }: { hostname?: string }) {
  const pathname = usePathname();
  const consent = useConsent();
  const host = hostname ?? (typeof window === "undefined" ? "" : window.location.hostname);
  const allowed = consent !== undefined && host !== BOOKING_HOST && isMeasuredPath(pathname);
  const load = allowed && consent === "accepted" && isMeasuredHost(host);

  useEffect(() => { entrySearch ??= window.location.search; }, []);

  useEffect(() => {
    // A loaded gtag keeps running across client-side navigation, so switch it off wherever it must not measure.
    Reflect.set(window, `ga-disable-${GA_MEASUREMENT_ID}`, !load);
    if (!load) return;
    if (window.gtag) return;
    window.dataLayer ??= [];
    window.gtag = function gtag() {
      // gtag.js only processes `arguments` objects, not arrays.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments as unknown as Record<string, unknown>);
    };
    // The notice asks to measure visits and ad results. Personalized ads (remarketing) are not asked for, so they stay denied.
    const ads = ADS_CONVERSION ? "granted" : "denied";
    window.gtag("consent", "default", { analytics_storage: "granted", ad_storage: ads, ad_user_data: ads, ad_personalization: "denied" });
    if (ADS_CONVERSION) restoreAdClick();
    window.gtag("js", new Date());
    window.gtag("config", GA_MEASUREMENT_ID, { ...entryCampaign(), allow_google_signals: false, allow_ad_personalization_signals: false });
    if (ADS_CONVERSION) window.gtag("config", ADS_CONVERSION.id, { allow_ad_personalization_signals: false });
  }, [consent, load]);

  return (
    <>
      {load && <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />}
      {load && <ViewTracker pathname={pathname} />}
      {allowed && consent === null && pathname !== "/politica-de-privacidade" && (
        <section className={styles.banner} aria-label="Aviso de cookies">
          <p>
            Posso usar cookies do Google para medir visitas, botões e anúncios?{" "}
            {host === BIO_HOST ? (
              <a href={`${MAIN_SITE_ORIGIN}/politica-de-privacidade`}>Privacidade</a>
            ) : (
              <Link href="/politica-de-privacidade">Privacidade</Link>
            )}
          </p>
          <div className={styles.actions}>
            <button type="button" onClick={() => writeConsent("rejected")}>Recusar</button>
            <button type="button" onClick={() => writeConsent("accepted")}>Aceitar</button>
          </div>
        </section>
      )}
    </>
  );
}
