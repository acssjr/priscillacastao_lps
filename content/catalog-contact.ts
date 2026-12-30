import { parsePrice, type AnalyticsItem, type CatalogItemId, type TrackingEvent } from "@/lib/analytics";
import type { CatalogPricingSettings } from "@/lib/booking-settings";

/**
 * One button and one WhatsApp message per option. Each message names what the person chose and the price they saw,
 * then leaves the answers Priscilla needs to book: experience, goal and availability.
 */
export type CatalogContact = { label: string; message: string; item: AnalyticsItem };

type Option = { name: string; category: AnalyticsItem["item_category"]; price: keyof CatalogPricingSettings; label: string; opening: (price: string) => string; questions: string[] };

const DATES = "Melhores dias e horários:";

const OPTIONS: Record<CatalogItemId, Option> = {
  "aula-individual-1": {
    name: "Aula individual", category: "aula", price: "individualSingle",
    label: "Quero marcar 1 aula",
    opening: (price) => `Oi, Priscilla! Quero marcar 1 aula individual (${price}).`,
    questions: ["Já dancei forró antes?", "O que quero aprender:", DATES],
  },
  "aula-individual-4": {
    name: "Pacote com 4 aulas individuais", category: "aula", price: "individualPackage",
    label: "Prefiro o pacote de 4",
    opening: (price) => `Oi, Priscilla! Quero o pacote com 4 aulas individuais (${price}).`,
    questions: ["Minha experiência no forró:", "O que quero trabalhar nas 4 aulas:", DATES],
  },
  "aula-dupla": {
    name: "Aula em dupla", category: "aula", price: "dupla",
    label: "A gente vem em dupla",
    opening: (price) => `Oi, Priscilla! Quero uma aula em dupla (${price} pra dupla).`,
    questions: ["Experiência de cada pessoa:", "O que a gente quer aprender:", "Dias e horários bons pra dupla:"],
  },
  "aula-grupo": {
    name: "Aula em grupo", category: "aula", price: "grupo",
    label: "Já tenho meu grupo",
    opening: (price) => `Oi, Priscilla! Quero uma aula pra um grupo de 4 pessoas (${price} no total).`,
    questions: ["O grupo já dança?", "Estilo (universitário, roots ou híbrida):", "Dias e horários bons pro grupo:"],
  },
  "curso-consciencia-corporal": {
    name: "Curso de consciência corporal", category: "curso", price: "courseSingle",
    label: "Quero mais controle",
    opening: (price) => `Oi, Priscilla! Quero fazer o curso de consciência corporal (${price}).`,
    questions: ["Há quanto tempo danço:", "O movimento que quero ajustar:", DATES],
  },
  "curso-musicalidade": {
    name: "Curso de musicalidade", category: "curso", price: "courseSingle",
    label: "Quero sentir a música",
    opening: (price) => `Oi, Priscilla! Quero fazer o curso de musicalidade (${price}).`,
    questions: ["Há quanto tempo danço:", "Minha maior dúvida com a música:", DATES],
  },
  "curso-autonomia": {
    name: "Curso de autonomia e criatividade", category: "curso", price: "courseSingle",
    label: "Quero criar sequências",
    opening: (price) => `Oi, Priscilla! Quero fazer o curso de autonomia e criatividade (${price}).`,
    questions: ["Passos que já conheço:", "O que quero conseguir criar:", DATES],
  },
  "curso-combo-3": {
    name: "Combo dos 3 cursos", category: "curso", price: "courseCombo",
    label: "Quero os três",
    opening: (price) => `Oi, Priscilla! Quero fazer os 3 cursos (${price}).`,
    questions: ["Há quanto tempo danço:", "Por qual quero começar:", DATES],
  },
};

const compose = (opening: string, questions: string[]) => `${opening}\n\n${questions.join("\n")}`;

export function buildCatalogContact(id: CatalogItemId, prices: CatalogPricingSettings): CatalogContact {
  const { name, category, price, label, opening, questions } = OPTIONS[id];
  const amount = prices[price];
  const value = parsePrice(amount);
  return {
    label,
    message: compose(opening(amount), questions),
    item: { item_id: id, item_name: name, item_category: category, ...(value === undefined ? {} : { price: value }) },
  };
}

export const catalogHelp = {
  label: "Quero ajuda pra escolher",
  message: compose("Oi, Priscilla! Vi os valores no catálogo e quero ajuda pra escolher.", ["Já danço forró?", "O que quero aprender:", "Vou só ou com alguém?"]),
};

export const catalogQuestion = {
  label: "Tirar uma dúvida",
  message: "Oi, Priscilla! Tô vendo seu catálogo e fiquei com uma dúvida:",
};

export const bioContact = {
  label: "Quero marcar minha aula",
  message: compose("Oi, Priscilla! Vim pelo seu Instagram e quero marcar uma aula.", ["Já danço forró?", "Individual, em dupla ou em grupo?", DATES]),
};

export function contactTracking({ item }: CatalogContact): TrackingEvent[] {
  return [
    { name: "select_item", item_list_id: "catalogo", items: [item] },
    { name: "whatsapp_click", placement: "catalog_item", offer: item.item_id, ...(item.price === undefined ? {} : { offer_price: item.price }) },
  ];
}

export const catalogItemIds = Object.keys(OPTIONS) as CatalogItemId[];
export const COURSE_IDS = ["curso-consciencia-corporal", "curso-musicalidade", "curso-autonomia"] as const satisfies readonly CatalogItemId[];
