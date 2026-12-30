"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect } from "react";
import { writeConsent } from "@/lib/consent";
import { BOOKING_HOST, GA_MEASUREMENT_ID, isMeasuredHost, isMeasuredPath } from "@/lib/google-analytics";
import { useConsent } from "./useConsent";
import styles from "./consent.module.css";

export function Analytics({ hostname }: { hostname?: string }) {
  const pathname = usePathname();
  const consent = useConsent();
  const host = hostname ?? (typeof window === "undefined" ? "" : window.location.hostname);
  const allowed = consent !== undefined && host !== BOOKING_HOST && isMeasuredPath(pathname);
  const load = allowed && consent === "accepted" && isMeasuredHost(host);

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
    window.gtag("js", new Date());
    window.gtag("config", GA_MEASUREMENT_ID);
  }, [consent, load]);

  return (
    <>
      {load && <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />}
      {allowed && consent === null && pathname !== "/politica-de-privacidade" && (
        <section className={styles.banner} aria-label="Aviso de cookies">
          <p>
            Uso o Google Analytics para saber quais páginas e botões são mais usados. Ele só liga se você aceitar.{" "}
            <Link href="/politica-de-privacidade">Política de privacidade</Link>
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
