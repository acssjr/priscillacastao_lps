import { Credit } from "@/components/credit/Credit";
import type { Metadata } from "next";
import Link from "next/link";
import { getBookingSettings } from "@/lib/scheduling-service";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { ConsentChoice } from "@/components/consent/ConsentChoice";
import styles from "./privacy.module.css";

// Redone when something is saved in the panel (refreshSite). The hour only covers what changes outside of it.
export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Política de privacidade | Priscilla Castão",
  robots: { index: true, follow: true },
};

export default async function PrivacyPage() {
  const { whatsappPhone } = await getBookingSettings({ readyMade: true });
  return (
    <main className={styles.page}>
      <Link href="/">Voltar para a página de aulas</Link>
      <h1>Política de privacidade</h1>
      <p>Esta página apresenta as aulas de forró de Priscilla Castão. O agendamento online pede nome e WhatsApp para marcar a aula.</p>
      <h2>Medição de visitas</h2>
      <p>Se você aceitar, o Google Analytics registra, com cookies, as páginas visitadas, as partes que apareceram na tela e os cliques em botões, links e perguntas, além de dados do aparelho e a localização aproximada. Nome, telefone do visitante e o conteúdo da conversa não são enviados. Sem o seu aceite, a medição fica desligada.</p>
      <p>Se você chegou por um anúncio no Google e aceitar, o Google Ads também usa um cookie para saber que o clique naquele anúncio levou a um toque no botão do WhatsApp. Isso mostra quais anúncios funcionam. Não uso esses dados para mostrar anúncios personalizados a você.</p>
      <ConsentChoice />
      <h2>WhatsApp e Instagram</h2>
      <p>Os links para WhatsApp e Instagram levam a serviços externos, sujeitos às políticas dessas plataformas. A mensagem sugerida no WhatsApp pode ser editada antes do envio.</p>
      <h2>Contato</h2>
      <p>Dúvidas sobre esta página podem ser enviadas diretamente a Priscilla pelo WhatsApp.</p>
      <a className={styles.contact} href={buildWhatsAppUrl(whatsappPhone, "Oi, Priscilla! Tenho uma dúvida sobre a página e a privacidade.")}>Falar com Priscilla</a>
      <footer className={styles.footer}><Credit linked tone="light" /></footer>
    </main>
  );
}
