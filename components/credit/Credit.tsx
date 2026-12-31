import styles from "./credit.module.css";

const CREDIT_URL = "https://www.antoniojr.com.br";

/** Last line of every public page. `linked` stays off where nothing may lead the visitor away: landing pages and booking. */
export function Credit({ linked = false, tone = "dark" }: { linked?: boolean; tone?: "dark" | "light" }) {
  const signature = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- official brand mark SVG */}
      <img className={styles.logo} src="/brand/credito/antonio-junior.svg" width={22} height={24} alt="" loading="lazy" decoding="async" />
      <strong className={styles.name}>Antônio Júnior</strong>
      <span className={styles.divider} aria-hidden="true" />
      <span className={styles.role}>Design &amp; Estratégia</span>
      {/* eslint-disable-next-line @next/next/no-img-element -- official verified seal SVG */}
      <img className={styles.badge} src="/brand/credito/verified.svg" width={15} height={15} alt="Verificado" loading="lazy" decoding="async" />
    </>
  );

  return (
    <div className={`${styles.credit} ${styles[tone]}`} data-credit="">
      <span className={styles.lead}>Site desenvolvido por</span>
      {linked ? (
        <a className={styles.signature} href={CREDIT_URL} target="_blank" rel="noopener">
          {signature}
        </a>
      ) : (
        <span className={styles.signature}>{signature}</span>
      )}
    </div>
  );
}
