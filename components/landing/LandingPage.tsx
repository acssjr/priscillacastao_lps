import Image from "next/image";
import Link from "next/link";
import brand from "@/components/brand/brand.module.css";
import { FloatingContact } from "@/components/brand/FloatingContact";
import { saans } from "@/components/brand/fonts";
import { LoopVideo } from "@/components/brand/LoopVideo";
import { PageMotion } from "@/components/brand/PageMotion";
import { CmsText } from "@/components/cms/edit-context";
import { authorizations, type Authorizations } from "@/content/landing-pages/authorizations";
import { pageLayout } from "@/content/landing-pages/layout";
import { fillPrices } from "@/content/landing-pages/prices";
import { alone, pair } from "@/content/landing-pages/page-content";
import type { CampaignId } from "@/content/landing-pages/registry";
import type { LandingCampaign } from "@/content/landing-pages/schema";
import { parsePrice, shortPrice } from "@/lib/analytics";
import type { CatalogPricingSettings } from "@/lib/booking-settings";
import { CampaignPhoto } from "./CampaignPhoto";
import { Comments } from "./Comments";
import { Contact, contactUrl } from "./Contact";
import { Doubts } from "./Doubts";
import { Questions } from "./Questions";
import styles from "./landing.module.css";

const PAGES = [
  { route: "/", name: "Começar do zero" },
  { route: "/evolua-no-forro", name: "Já danço forró" },
  { route: "/forro-roots", name: "Forró roots" },
];

type Props = { campaign: LandingCampaign; prices: CatalogPricingSettings; allowed?: Authorizations };

export function LandingPage({ campaign, prices, allowed = authorizations }: Props) {
  const { opening, doubts, roles, approach, lesson, practice, comments, ball, classes, story, questions, farewell, contacts } = campaign;
  const layout = pageLayout(campaign.id as CampaignId, allowed);
  const context = { phone: campaign.whatsapp.phone, prices };
  const quotes = comments.quotes.map((quote, index) => ({ ...quote, index })).filter((quote) => allowed[quote.key]);
  const quoted = layout.quote && quotes.find((quote) => quote.key === layout.quote!.person);
  const pile = quotes.filter((quote) => quote !== quoted);
  const amount = (price: string) => ({ offer_price: parsePrice(price) });

  const cost = (price: string, field: string, unit: string) => <p className={styles.price}><b data-long={parsePrice(price) === undefined || undefined}>{shortPrice(price)}</b><CmsText field={field} value={unit} /></p>;

  const approachBlock = <section id="como-e-a-aula" className={`${styles.approach} ${brand.edge}`} aria-labelledby={lesson.shown ? "lesson-title" : undefined} data-steps={lesson.shown || undefined}>
    {lesson.shown ? <div>
      <h2 id="lesson-title"><CmsText field="lesson.title" value={lesson.title} /></h2>
      <ol className={styles.steps}>{lesson.steps.map((step, index) => <li key={index}><div>
        <h3><CmsText field={`lesson.steps.${index}.title`} value={step.title} /></h3>
        <p><CmsText field={`lesson.steps.${index}.body`} value={step.body} /></p>
      </div></li>)}</ol>
    </div> : <div>
      <p className={styles.statement}><CmsText field="approach.title" value={approach.title} /></p>
      {approach.body && <p><CmsText field="approach.body" value={approach.body} /></p>}
    </div>}
    <Image src="/images/marca/acrilico-pandeiro.webp" alt="" width={640} height={519} sizes="(min-width: 900px) 24vw, 240px" quality={85} className={styles.piece} />
  </section>;

  const practiceBlock = allowed.nandaLesson && <section id="primeira-aula" className={`${styles.practice} ${brand.sheet}`} aria-labelledby="practice-title">
    <div className={styles.film}><LoopVideo src="/videos/aula-roots" poster="/images/marca/aula-roots.webp" label="primeira aula de roots de Nanda" /></div>
    <div className={`${styles.told} ${brand.edge}`} data-hides-contact>
      <h2 id="practice-title"><CmsText field="practice.title" value={practice.title} /></h2>
      {/* On the roots page this line repeats what Nanda wrote. */}
      {(allowed.nanda || !layout.practiceFirst) && <p><CmsText field="practice.body" value={practice.body} /></p>}
      <Contact context={context} content={practice} field="practice" tracking={{ placement: "proof", offer: "a-definir" }} />
    </div>
  </section>;

  return <main id="conteudo" data-campaign={campaign.id} className={`${saans.className} ${brand.page} ${styles.landing}`}>
    <PageMotion />
    <header className={`${styles.header} ${brand.edge}`} aria-label="Priscilla Castão">
      <a href="#inicio" className={styles.logo} aria-label="Priscilla Castão, professora de forró: início">
        <picture>
          <source media="(min-width: 900px)" srcSet="/brand/logo-professora-horizontal.svg" />
          <img src="/brand/logo-professora-vertical.svg" width={1009} height={658} alt="" />
        </picture>
      </a>
      <Contact plain context={context} content={contacts.header} field="contacts.header" tracking={{ placement: "header", offer: "a-definir" }} className={`${brand.button} ${brand.glass} ${styles.talk}`} />
    </header>

    <div className={brand.stack} data-stack="cover">
      <section id="inicio" className={styles.cover} data-cover={layout.cover} aria-labelledby="opening-title">
        <div className={styles.picture}><CampaignPhoto priority image={opening.image} field="opening.image" /></div>
        <div className={styles.veil} />
        <div className={`${styles.intro} ${brand.edge}`} data-hides-contact>
          <h1 id="opening-title"><CmsText field="opening.title" value={opening.title} /></h1>
          <p><CmsText field="opening.body" value={opening.body} /> <CmsText field="opening.roles" value={opening.roles} /></p>
          <div className={styles.action}>
            <Contact context={context} content={opening} field="opening" tracking={{ placement: "hero", offer: "a-definir" }} />
            <p className={styles.note}><CmsText field="opening.note" value={opening.note} /></p>
          </div>
        </div>
      </section>

      <section id="momento" className={`${styles.doubts} ${brand.edge} ${brand.sheet}`} aria-labelledby="doubts-title">
        <div className={styles.heading}><h2 id="doubts-title"><CmsText field="doubts.title" value={doubts.title} /></h2><p><CmsText field="doubts.note" value={doubts.note} /></p></div>
        <Doubts content={doubts} scenes={layout.scenes} context={context} quote={quoted && { option: layout.quote!.option, from: quoted }} />
      </section>
    </div>

    {layout.practiceFirst && practiceBlock}

    <section id="metodo" className={styles.roles} aria-labelledby="roles-title" data-hides-contact>
      <div className={styles.frame}><CampaignPhoto image={!allowed.partner && roles.image.src === pair.src ? alone.find(({ src }) => src !== opening.image.src && src !== story.image.src)! : roles.image} field="roles.image" sizes="(min-width: 900px) 48vw, 100vw" wide={false} /></div>
      <div className={`${styles.sides} ${brand.edge}`}>
        <div><h2 id="roles-title"><CmsText field="roles.title" value={roles.title} /></h2><p><CmsText field="roles.body" value={roles.body} /></p></div>
        <ul>{roles.options.map((option, index) => <li key={index}><h3><CmsText field={`roles.options.${index}.title`} value={option.title} /></h3><p><CmsText field={`roles.options.${index}.body`} value={option.body} /></p></li>)}</ul>
      </div>
    </section>

    {practiceBlock && !layout.practiceFirst ? <div className={brand.stack} data-stack="end">{approachBlock}{practiceBlock}</div> : approachBlock}

    {pile.length > 0 && <section id="depoimentos" className={styles.comments} aria-labelledby="comments-title">
      <div>
        <h2 id="comments-title" className={brand.edge}><CmsText field="comments.title" value={comments.title} /></h2>
        <Comments quotes={pile} />
      </div>
    </section>}

    <section id="baile" className={`${styles.ball} ${brand.edge}`} aria-labelledby="ball-title">
      <Image src={`/images/marca/luz-${allowed.nandaLesson ? "aula-roots" : "ensaio"}.webp`} alt="" width={600} height={760} unoptimized className={styles.glow} />
      <h2 id="ball-title"><CmsText field="ball.title" value={ball.title} /></h2>
      <Image src="/images/marca/acrilico-zabumba.webp" alt="" width={634} height={640} sizes="(min-width: 900px) 30vw, 52vw" quality={85} className={styles.piece} />
    </section>

    <section id="aulas" className={`${styles.classes} ${brand.edge}`} aria-labelledby="classes-title">
      <Image src="/images/marca/luz-ensaio.webp" alt="" width={600} height={760} unoptimized className={styles.glow} />
      <h2 id="classes-title"><CmsText field="classes.title" value={classes.title} /></h2>
      <div className={styles.options}>
        <article>
          <div><h3><CmsText field="classes.individual.title" value={classes.individual.title} /></h3><p><CmsText field="classes.individual.body" value={classes.individual.body}>{fillPrices(classes.individual.body, prices)}</CmsText></p>{cost(prices.individualSingle, "classes.individual.unit", classes.individual.unit)}</div>
          <Image src="/images/marca/figura-uma.webp" alt="" width={337} height={620} sizes="(min-width: 900px) 290px, 108px" quality={85} />
          <div data-hides-contact><Contact context={context} content={classes.individual} field="classes.individual" tracking={{ placement: "format", offer: "individual", ...amount(prices.individualSingle) }} /></div>
        </article>
        <article>
          <div><h3><CmsText field="classes.dupla.title" value={classes.dupla.title} /></h3><p><CmsText field="classes.dupla.body" value={classes.dupla.body}>{fillPrices(classes.dupla.body, prices)}</CmsText></p>{cost(prices.dupla, "classes.dupla.unit", classes.dupla.unit)}</div>
          <Image src="/images/marca/figura-duas.webp" alt="" width={376} height={620} sizes="(min-width: 900px) 290px, 108px" quality={85} />
          <div data-hides-contact><Contact context={context} content={classes.dupla} field="classes.dupla" tracking={{ placement: "format", offer: "dupla", ...amount(prices.dupla) }} /></div>
        </article>
      </div>
      <p className={styles.extra}><CmsText field="classes.group.lead" value={classes.group.lead} /> <Contact plain context={context} content={classes.group} field="classes.group" tracking={{ placement: "format_alternative", offer: "grupo-workshop" }} className={styles.link} /> <Link href="/catalogo">Ver todos os valores</Link></p>
    </section>

    <section id="sobre" className={styles.story} aria-labelledby="story-title">
      <div className={`${styles.text} ${brand.edge}`}>
        <h2 id="story-title"><CmsText field="story.title" value={story.title} /></h2>
        <p><CmsText field="story.body" value={story.body} /></p>
        <ul>{story.milestones.map((item, index) => <li key={index}><b><CmsText field={`story.milestones.${index}.year`} value={item.year} /></b><span><CmsText field={`story.milestones.${index}.body`} value={item.body} /></span></li>)}</ul>
        <p><CmsText field="story.ending" value={story.ending} /></p>
      </div>
      <div className={styles.portrait}><CampaignPhoto image={story.image} field="story.image" /></div>
    </section>

    <div className={brand.stack} data-stack="end">
      <section id="duvidas" className={`${styles.questions} ${brand.edge}`} aria-labelledby="questions-title" data-hides-contact>
        <div className={styles.side}>
          <h2 id="questions-title"><CmsText field="questions.title" value={questions.title} /></h2>
          <Image {...layout.questionsPhoto} alt="" sizes="(min-width: 900px) 46vw, 1px" quality={85} />
        </div>
        <Questions items={questions.items} prices={prices} />
      </section>

      <section id="agendar" className={`${styles.closing} ${brand.edge} ${brand.sheet}`} aria-labelledby="closing-title" data-hides-contact>
        <Image src="/images/marca/acrilico-p.webp" alt="" width={600} height={640} sizes="(min-width: 900px) 25vw, 138px" quality={85} className={styles.monogram} />
        <h2 id="closing-title"><CmsText field="farewell.title" value={farewell.title} /></h2>
        <p><CmsText field="farewell.body" value={farewell.body} /></p>
        <Contact context={context} content={farewell} field="farewell" tracking={{ placement: "closing", offer: "a-definir" }} />
        <footer className={styles.footer}>
          {/* eslint-disable-next-line @next/next/no-img-element -- vector logo */}
          <img src="/brand/logo-professora-horizontal.svg" width={1887} height={382} alt="Priscilla Castão, professora de forró" loading="lazy" />
          <nav aria-label="Outras páginas">
            <Link href="/catalogo">Aulas e valores</Link>
            {PAGES.filter((page) => page.route !== campaign.route).map((page) => <Link key={page.route} href={page.route}>{page.name}</Link>)}
            <Link href="/politica-de-privacidade">Privacidade</Link>
          </nav>
          <p>Forró universitário, roots e dança híbrida em Salvador.</p>
        </footer>
      </section>
    </div>

    <FloatingContact href={contactUrl(context, contacts.floating.message)} label={contacts.floating.cta} tracking={[{ name: "whatsapp_click", placement: "sticky", offer: "a-definir" }]} />
  </main>;
}
