import { z } from "zod";

export const OfferKeySchema = z.enum(["individual", "dupla", "grupo-workshop"]);
export type OfferKey = z.infer<typeof OfferKeySchema>;

const ImageSchema = z.object({
  src: z.string().regex(/^\/(?!\/)[a-zA-Z0-9/_.,%-]+$/),
  alt: z.string().min(8),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  position: z.string().regex(/^\d{1,3}% \d{1,3}%$/).optional(),
});

const RichSectionSchema = z.object({
  eyebrow: z.string().min(1),
  title: z.string().min(1),
  body: z.array(z.string().min(1)).min(1),
});

/** Content of the pages before December 2026. It is not shown any more, but stays valid so saved versions can still be opened. */
export const PreviousCampaignSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  route: z.string().startsWith("/"),
  meta: z.object({
    title: z.string().min(20),
    description: z.string().min(50),
    ogAlt: z.string().min(8),
  }),
  navigation: z.array(z.object({ label: z.string().min(1), target: z.string().startsWith("#") })).min(3),
  ui: z.object({
    headerCta: z.string().min(2),
    mobileMenuCta: z.string().min(2),
    recognitionAriaLabel: z.string().min(5),
    footerDescription: z.string().min(10),
    footerMethodLabel: z.string().min(2),
    sticky: z.object({
      title: z.string().min(2),
      note: z.string().min(2),
      ariaLabel: z.string().min(5),
      mobileLabel: z.string().min(2),
      desktopLabel: z.string().min(2),
    }),
  }),
  hero: RichSectionSchema.extend({
    titleEmphasis: z.string().min(1),
    proofPoints: z.array(z.string().min(1)).length(2),
    image: ImageSchema,
    cta: z.string().min(2),
    ctaNote: z.object({
      lead: z.string().min(5),
      bridge: z.string().min(5),
      details: z.string().min(5),
    }),
    location: z.string().min(2),
  }).refine((hero) => hero.title.toLocaleLowerCase("pt-BR").includes(hero.titleEmphasis.toLocaleLowerCase("pt-BR")), {
    message: "Hero title must contain its emphasized text",
    path: ["titleEmphasis"],
  }),
  recognition: RichSectionSchema,
  method: RichSectionSchema.extend({
    highlight: z.string().min(1),
    pillars: z.array(z.object({ title: z.string().min(1), body: z.string().min(1) })).length(3),
    image: ImageSchema,
  }).refine((method) => method.title.toLocaleLowerCase("pt-BR").includes(method.highlight.toLocaleLowerCase("pt-BR")), {
    message: "Method title must contain its highlighted text",
    path: ["highlight"],
  }),
  proof: z.object({
    anchor: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    poster: ImageSchema,
    slides: z.array(z.object({
      title: z.string().min(2),
      body: z.string().min(10),
    })).length(3),
    cta: z.string().min(2),
  }),
  formats: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    note: z.string().min(10),
    alternative: z.object({
      key: z.literal("grupo-workshop"),
      title: z.string().min(1),
      cta: z.string().min(2),
    }),
  }),
  offers: z.array(z.object({
    key: z.enum(["individual", "dupla"]),
    title: z.string().min(1),
    audience: z.string().min(1),
    body: z.string().min(1),
    primary: z.boolean(),
    cta: z.string().min(2),
  })).length(2),
  about: RichSectionSchema.extend({ image: ImageSchema }),
  process: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    steps: z.array(z.object({ title: z.string().min(1), body: z.string().min(1) })).length(3),
  }),
  faq: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    items: z.array(z.object({ question: z.string().min(1), answer: z.string().min(1) })).min(1).max(30),
  }),
  closing: RichSectionSchema.extend({ cta: z.string().min(2) }),
  whatsapp: z.object({
    phone: z.string().regex(/^55\d{10,11}$/, "Informe o WhatsApp com 55, DDD e número."),
    messages: z.object({
      general: z.string().min(20),
      individual: z.string().min(20),
      dupla: z.string().min(20),
      "grupo-workshop": z.string().min(20),
    }),
  }),
  instagram: z.string().url().refine(value => value.startsWith("https://"), "Use https://.").optional(),
});

const text = z.string().trim().min(1);
const contact = { cta: text, message: text };

/** Every block of the current pages. Blocks missing from a saved version are filled in by `withPageDefaults`. */
export const PageContentSchema = z.object({
  search: z.object({ title: z.string().min(20), description: z.string().min(50), ogAlt: z.string().min(8) }),
  opening: z.object({ title: text, body: text, roles: text, ...contact, note: text, image: ImageSchema }),
  doubts: z.object({ title: text, note: text, options: z.array(z.object({ label: text, title: text, body: text, ...contact })).length(4) }),
  roles: z.object({ title: text, body: text, options: z.array(z.object({ title: text, body: text })).length(3), image: ImageSchema }),
  approach: z.object({ title: text, body: z.string().trim() }),
  lesson: z.object({ shown: z.boolean(), title: text, steps: z.array(z.object({ title: text, body: text })).length(3) }),
  practice: z.object({ title: text, body: text, ...contact }),
  comments: z.object({ title: text, quotes: z.array(z.object({ key: z.enum(["nanda", "gibson", "bruno"]), quote: text, name: text, source: text })).length(3) }),
  ball: z.object({ title: text }),
  classes: z.object({
    title: text,
    individual: z.object({ title: text, body: text, unit: text, ...contact }),
    dupla: z.object({ title: text, body: text, unit: text, ...contact }),
    group: z.object({ lead: text, ...contact }),
  }),
  story: z.object({ title: text, body: text, milestones: z.array(z.object({ year: text, body: text })).length(3), ending: text, image: ImageSchema }),
  questions: z.object({ title: text, items: z.array(z.object({ question: text, answer: text })).min(1).max(30) }),
  farewell: z.object({ title: text, body: text, ...contact }),
  contacts: z.object({ header: z.object(contact), floating: z.object(contact) }),
});

export const LandingCampaignSchema = PreviousCampaignSchema.extend(PageContentSchema.shape);

export type PageContent = z.infer<typeof PageContentSchema>;
export type PreviousCampaign = z.infer<typeof PreviousCampaignSchema>;
export type LandingCampaign = PreviousCampaign & PageContent;
export type LandingImage = z.infer<typeof ImageSchema>;
