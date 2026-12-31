import type { Metadata } from "next";
import Link from "next/link";
import brand from "@/components/brand/brand.module.css";
import { saans } from "@/components/brand/fonts";
import { Credit } from "@/components/credit/Credit";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Página não encontrada | Priscilla Castão" };

export default function NotFound() {
  return <main id="conteudo" className={`${saans.className} ${brand.page} ${brand.edge} ${styles.missing}`}>
    {/* eslint-disable-next-line @next/next/no-img-element -- vector logo */}
    <img src="/brand/logo-professora-horizontal.svg" width={1887} height={382} alt="Priscilla Castão, professora de forró" />
    <div>
      <h1>Essa página não existe.</h1>
      <p>O endereço pode ter mudado. Escolha por onde continuar.</p>
      <nav aria-label="Outras páginas"><Link className={brand.button} href="/">Aulas de forró</Link><Link href="/catalogo">Ver aulas e valores</Link></nav>
    </div>
    <footer><Credit linked /></footer>
  </main>;
}
