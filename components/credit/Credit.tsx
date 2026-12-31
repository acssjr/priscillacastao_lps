import styles from "./credit.module.css";

/** Last line of every public page. `linked` stays off where nothing may lead the visitor away: landing pages and booking. */
export function Credit({ linked = false }: { linked?: boolean }) {
  return <small className={styles.credit}>Site desenvolvido por {linked ? <a href="https://www.antoniojr.com.br" target="_blank" rel="noopener">Antônio Júnior</a> : "Antônio Júnior"}</small>;
}
