"use client";

import { writeConsent } from "@/lib/consent";
import { useConsent } from "./useConsent";
import styles from "./consent.module.css";

export function ConsentChoice() {
  const consent = useConsent();
  return (
    <div className={styles.choice}>
      <p role="status">
        {consent === "accepted" ? "Medição ligada neste navegador." : "Medição desligada neste navegador."}
      </p>
      <div className={styles.actions}>
        <button type="button" aria-pressed={consent === "rejected"} onClick={() => writeConsent("rejected")}>Recusar</button>
        <button type="button" aria-pressed={consent === "accepted"} onClick={() => writeConsent("accepted")}>Aceitar</button>
      </div>
    </div>
  );
}
