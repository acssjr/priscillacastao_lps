import { Credit } from "@/components/credit/Credit";
import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import brand from "@/components/brand/brand.module.css";
import { FloatingContact } from "@/components/brand/FloatingContact";
import { saans } from "@/components/brand/fonts";
import { ChevronDown, WhatsAppIcon } from "@/components/brand/Icons";
import { LoopVideo } from "@/components/brand/LoopVideo";
import { PageMotion } from "@/components/brand/PageMotion";
import { Photo } from "@/components/brand/Photo";
import { FeedbackLink } from "@/components/navigation/FeedbackLink";
import { buildCatalogContact, catalogHelp, catalogQuestion, contactTracking } from "@/content/catalog-contact";
import { catalogQuestions, groupShare, lessonSteps, themeCourses } from "@/content/catalog-page";
import { parsePrice, shortPrice, type CatalogItemId, type TrackingEvent } from "@/lib/analytics";
import { getBookingSettings } from "@/lib/scheduling-service";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import styles from "./catalog.module.css";

const description = "Aulas particulares de forró em Salvador: individual, em dupla e em grupo. Veja os valores e os cursos de Priscilla Castão.";

// Redone when something is saved in the panel (refreshSite). The hour only covers what changes outside of it.
export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Aulas e valores | Priscilla Castão",
  description,
  robots: { index: false, follow: false },
  openGraph: { title: "Aulas e valores | Priscilla Castão", description, url: "/catalogo", type: "website", locale: "pt_BR", siteName: "Priscilla Castão", images: [{ url: "/images/priscilla-catalogo-capa.webp", width: 900, height: 1125, alt: "Priscilla Castão, professora de forró" }] },
};

export const viewport: Viewport = { themeColor: "#2b170e" };

/** The panel accepts free text: only a plain price is set in the large, single-line size. */
function Price({ amount }: { amount: string }) {
  return <b data-long={parsePrice(amount) === undefined || undefined}>{shortPrice(amount)}</b>;
}

function Contact({ phone, label, message, tracking }: { phone: string; label: string; message: string; tracking: TrackingEvent[] }) {
  return <FeedbackLink href={buildWhatsAppUrl(phone, message)} tracking={tracking} target="_blank" rel="noopener noreferrer" feedback="Abrindo o WhatsApp…" className={brand.button} data-hides-contact>
    <WhatsAppIcon />{label}
  </FeedbackLink>;
}

export default async function CatalogPage() {
  const { catalogPrices: prices, whatsappPhone: phone } = await getBookingSettings({ readyMade: true });
  const option = (id: CatalogItemId) => buildCatalogContact(id, prices);
  const items = (...ids: CatalogItemId[]) => JSON.stringify(ids.map((id) => option(id).item));
  const contact = (id: CatalogItemId) => {
    const chosen = option(id);
    return <Contact phone={phone} label={chosen.label} message={chosen.message} tracking={contactTracking(chosen)} />;
  };
  const share = groupShare(prices.grupo);

  return <main id="conteudo" className={`${saans.className} ${brand.page}`}>
    <PageMotion />
    <header className={`${styles.header} ${brand.edge}`} aria-label="Priscilla Castão">
      <Link href="/" className={styles.logo} aria-label="Priscilla Castão, professora de forró: página inicial">
        <picture>
          <source media="(min-width: 900px)" srcSet="/brand/logo-professora-horizontal.svg" />
          <img src="/brand/logo-professora-vertical.svg" width={1009} height={658} alt="" />
        </picture>
      </Link>
      <FeedbackLink href="/links" feedback="Voltando aos links…" className={`${brand.button} ${brand.glass} ${styles.back}`}>Meus links</FeedbackLink>
    </header>

    <div className={brand.stack} data-stack="cover">
      <section className={styles.hero} aria-labelledby="catalog-title">
        <div className={styles.scene}>
          <Photo priority alt="Priscilla Castão sorrindo, com blusa vermelha, em frente a uma parede terracota"
            phone={{ src: "/images/marca/ensaio-03.webp", width: 1118, height: 1560, sizes: "100vw" }}
            desktop={{ src: "/images/marca/ensaio-03-largo.webp", width: 2618, height: 1560, sizes: "100vw" }} />
        </div>
        <div className={styles.veil} />
        <div className={`${styles.intro} ${brand.edge}`} data-hides-contact>
          <h1 id="catalog-title" data-catalog-enter>Aulas e valores.</h1>
          <p data-catalog-enter>Forró universitário, roots e dança híbrida em Salvador.</p>
          <nav className={`${styles.index} ${brand.glass}`} aria-label="Valores por formato" data-catalog-enter>
            <ul>
              <li><a href="#individual"><span>Individual</span><Price amount={prices.individualSingle} /><ChevronDown /></a></li>
              <li><a href="#dupla"><span>Em dupla</span><Price amount={prices.dupla} /><ChevronDown /></a></li>
              <li><a href="#grupo"><span>Grupo de 4</span><Price amount={prices.grupo} /><ChevronDown /></a></li>
            </ul>
          </nav>
        </div>
      </section>

      <section id="formatos" className={`${styles.formats} ${brand.edge} ${brand.sheet}`} aria-labelledby="formats-title">
        <div className={styles.heading}><h2 id="formats-title">Como você quer aprender?</h2><p>Cada aula tem 1h.</p></div>
        <div className={styles.cards}>
          <article id="individual" className={`${styles.card} ${styles.single}`} data-track-items={items("aula-individual-1", "aula-individual-4")}>
            <div className={styles.about}>
              <div><h3>Aula individual</h3><p>Pra começar do zero ou melhorar o que você já dança. Não precisa levar par: eu danço com você.</p></div>
              <Image src="/images/marca/figura-uma.webp" alt="" width={337} height={620} sizes="(min-width: 900px) 250px, 112px" quality={85} />
            </div>
            <ul className={styles.prices}>
              <li><div><span>1 aula</span><Price amount={prices.individualSingle} /></div>{contact("aula-individual-1")}</li>
              <li><div><span>4 aulas</span><Price amount={prices.individualPackage} />{prices.individualPackageSaving && <small>{prices.individualPackageSaving}</small>}</div>{contact("aula-individual-4")}</li>
            </ul>
          </article>
          <article id="dupla" className={`${styles.card} ${styles.pair}`} data-track-items={items("aula-dupla")}>
            <div className={styles.about}>
              <div><h3>Aula em dupla</h3><p>Pra duas pessoas que querem aprender juntas. Eu acompanho cada uma de perto.</p></div>
              <Image src="/images/marca/figura-duas.webp" alt="" width={376} height={620} sizes="(min-width: 900px) 250px, 112px" quality={85} />
            </div>
            <ul className={styles.prices}><li><div><span>1 aula</span><Price amount={prices.dupla} /><small>Valor pra dupla.</small></div>{contact("aula-dupla")}</li></ul>
          </article>
          <article id="grupo" className={`${styles.card} ${styles.group}`} data-track-items={items("aula-grupo")}>
            <div className={styles.about}>
              <div><h3>Aula em grupo</h3><p>Pra quatro pessoas. Vocês escolhem o estilo, e eu parto da experiência do grupo.</p></div>
              <Image src="/images/marca/figura-grupo.webp" alt="" width={620} height={502} sizes="(min-width: 900px) 320px, 250px" quality={85} />
            </div>
            <ul className={styles.prices}><li><div><span>1 aula</span><Price amount={prices.grupo} /><small>Pra 4 pessoas{share && `, ${share} pra cada`}.</small></div>{contact("aula-grupo")}</li></ul>
          </article>
        </div>
        <p className={styles.note}>Os valores podem ser atualizados. Eu confirmo com você na conversa.</p>
      </section>
    </div>

    <section id="como-sao" className={styles.method} aria-labelledby="method-title" data-hides-contact>
      <div className={styles.film}><LoopVideo src="/videos/aula-roots" poster="/images/marca/aula-roots.webp" label="trecho de uma aula de forró roots" /></div>
      <div className={`${styles.steps} ${brand.edge}`}>
        <h2 id="method-title">Como é a aula</h2>
        <ol>{lessonSteps.map((step) => <li key={step.title}><div><h3>{step.title}</h3><p>{step.text}</p></div></li>)}</ol>
      </div>
    </section>

    <section id="cursos" className={`${styles.courses} ${brand.edge}`} aria-labelledby="courses-title">
      <h2 id="courses-title">Cursos de um tema só</h2>
      <p>Cada um tem 1h. Dá pra fazer separado ou juntar os três.</p>
      <div className={styles.rail}>{themeCourses.map((course) => <article key={course.id} data-track-items={items(course.id)}>
        <Image {...course.art} alt="" sizes="(min-width: 900px) 320px, 220px" quality={85} />
        <h3>{course.title}</h3><p>{course.text}</p><Price amount={prices.courseSingle} />{contact(course.id)}
      </article>)}</div>
      <div className={styles.combo} data-track-items={items("curso-combo-3")}>
        <div><h3>Os três cursos juntos</h3><p>Corpo, escuta e criatividade.</p></div>
        <div><Price amount={prices.courseCombo} />{prices.courseComboSaving && <small>{prices.courseComboSaving}</small>}</div>
        {contact("curso-combo-3")}
      </div>
    </section>

    <div className={brand.stack} data-stack="end">
      <section id="duvidas" className={`${styles.questions} ${brand.edge}`} aria-labelledby="questions-title" data-hides-contact>
        <div className={styles.portrait}>
          <h2 id="questions-title">Antes de escolher</h2>
          <Photo alt="" phone={{ src: "/images/marca/ensaio-01.webp", width: 1500, height: 1560, sizes: "(min-width: 900px) 46vw, 1px" }} />
        </div>
        <div>{catalogQuestions.map((item, index) => <details key={item.id} name="duvidas" open={index === 0} data-track-detail={`duvida-${item.id}`}>
          <summary><h3>{item.question}</h3><i aria-hidden="true" /></summary><p>{item.answer}</p>
        </details>)}</div>
      </section>

      <section id="ajuda" className={`${styles.closing} ${brand.edge} ${brand.sheet}`} aria-labelledby="help-title" data-hides-contact>
        <Image src="/images/marca/acrilico-p.webp" alt="" width={600} height={640} sizes="(min-width: 900px) 25vw, 104px" quality={85} className={styles.monogram} />
        <h2 id="help-title">Eu te ajudo a escolher.</h2>
        <p>Me conta se você já dança e o que quer aprender. A mensagem já vai começada, é só completar.</p>
        <Contact phone={phone} label={catalogHelp.label} message={catalogHelp.message} tracking={[{ name: "whatsapp_click", placement: "catalog_help", offer: "ajuda-para-escolher" }]} />
        <footer className={styles.footer}>
          {/* eslint-disable-next-line @next/next/no-img-element -- vector logo */}
          <img src="/brand/logo-professora-horizontal.svg" width={1887} height={382} alt="Priscilla Castão, professora de forró" loading="lazy" />
          <nav aria-label="Outras páginas"><Link href="/links">Meus links</Link><Link href="/">Começar do zero</Link><Link href="/evolua-no-forro">Já danço forró</Link><Link href="/forro-roots">Forró roots</Link><Link href="/politica-de-privacidade">Privacidade</Link></nav>
          <p>Forró universitário, roots e dança híbrida em Salvador.</p>
          <Credit linked />
        </footer>
      </section>
    </div>

    <FloatingContact href={buildWhatsAppUrl(phone, catalogQuestion.message)} label={catalogQuestion.label} tracking={[{ name: "whatsapp_click", placement: "catalog_question", offer: "a-definir" }]} />
  </main>;
}
