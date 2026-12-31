import { fieldLabel } from "./labels";
import { getCampaign, type CampaignId } from "@/content/landing-pages/registry";
import { pageBlocks } from "@/content/landing-pages/page-content";
import { LandingCampaignSchema, type LandingCampaign } from "@/content/landing-pages/schema";
export const campaignIds = ["forro-do-zero", "forro-evolucao", "forro-roots"] as const;
export const campaignNames: Record<CampaignId, string> = { "forro-do-zero": "Forró do zero", "forro-evolucao": "Evolua no forró", "forro-roots": "Forró roots" };
export type ContentValues = Record<CampaignId, LandingCampaign>;
export const defaults = Object.fromEntries(campaignIds.map(id => [id, getCampaign(id)])) as ContentValues;
/**
 * Versions saved before these pages existed have none of the new blocks: the approved text fills them, and nothing saved is lost.
 * The phone and the Instagram they carry are left out, so an old number can never come back with an old version.
 */
export function withPageDefaults(values: Partial<Record<CampaignId, Partial<LandingCampaign>>>): ContentValues {
  return Object.fromEntries(campaignIds.map(id => {
    const saved = values[id];
    if (!saved) return [id, defaults[id]];
    const kept: Record<string, unknown> = { ...saved, whatsapp: { messages: saved.whatsapp?.messages } };
    delete kept.instagram;
    return [id, { ...kept, ...Object.fromEntries(pageBlocks.map(block => [block, saved[block] ?? defaults[id][block]])) }];
  })) as ContentValues;
}
/** Only what was really edited is stored. Otherwise the first save would freeze today's text and hide later corrections. */
export function withoutPageDefaults(values: ContentValues): ContentValues {
  return Object.fromEntries(campaignIds.map(id => [id, Object.fromEntries(Object.entries(values[id]).filter(([key, value]) =>
    !(pageBlocks as string[]).includes(key) || !sameContent(value, defaults[id][key as keyof LandingCampaign])))])) as ContentValues;
}
// The database does not keep the order of the keys.
function sameContent(a: unknown, b: unknown): boolean {
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return a === b;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(key => sameContent((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]));
}
export const sections = [
  { id: "opening", title: "Abertura", note: "A primeira mensagem, a foto e o convite para marcar.", anchor: "inicio" },
  { id: "doubts", title: "O que te impede", note: "As quatro frases, a resposta de cada uma e o botão com a mensagem pronta.", anchor: "momento" },
  { id: "roles", title: "Os dois lados da dança", note: "Conduzir e ser conduzido.", anchor: "metodo" },
  { id: "approach", title: "Jeito de ensinar", note: "A frase grande e os três passos da aula. Marque a opção para mostrar os passos no lugar da frase.", anchor: "como-e-a-aula" },
  { id: "practice", title: "Primeira aula de roots", note: "O vídeo da aula de Nanda.", anchor: "primeira-aula" },
  { id: "comments", title: "Comentários", note: "O que alunos e seguidores escreveram. Não mude as palavras da pessoa.", anchor: "depoimentos" },
  { id: "ball", title: "Baile", note: "A frase entre os comentários e as aulas.", anchor: "baile" },
  { id: "classes", title: "Aulas e valores", note: "Os preços vêm do painel do agendamento. Na descrição de cada aula, {individual}, {pacote4} e {dupla} viram o preço atual.", anchor: "aulas" },
  { id: "story", title: "Trajetória", note: "A apresentação de Priscilla e o retrato.", anchor: "sobre" },
  { id: "questions", title: "Dúvidas frequentes", note: "Perguntas e respostas. Nas respostas, {individual}, {pacote4} e {dupla} viram o preço atual.", anchor: "duvidas" },
  { id: "farewell", title: "Convite final", note: "A mensagem de encerramento e o botão de contato.", anchor: "agendar" },
  { id: "contact", title: "Contato", note: "O número em uso, o botão do topo e o botão flutuante.", anchor: "" },
  { id: "search", title: "Busca e compartilhamento", note: "Como a página aparece nas buscas e nos links compartilhados.", anchor: "" },
] as const;
export { fieldLabel };
export function editableKeys(section: string): string[] {
  if (section === "contact") return ["contacts"];
  if (section === "approach") return ["approach", "lesson"];
  return [section];
}
export const protectedKeys = new Set(["id", "route", "key", "anchor", "target", "width", "height", "position"]);
export function validateContent(raw: unknown): ContentValues {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Conteúdo inválido.");
  const result = {} as ContentValues, filled = withPageDefaults(raw);
  for (const id of campaignIds) {
    if (!(raw as Record<string, unknown>)[id]) throw new Error("Conteúdo inválido.");
    const parsed = LandingCampaignSchema.safeParse(filled[id]);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const path = issue.path.map(part => typeof part === "number" ? String(part + 1) : fieldLabel(String(part))).join(" → ");
      const reason = issue.message.startsWith("Too small") ? "Preencha o campo com um texto válido."
        : issue.message.startsWith("Too big") ? "Reduza a quantidade de itens."
        : issue.message.startsWith("Invalid") ? "Confira o formato deste campo." : issue.message;
      throw new Error(`${campaignNames[id]} · ${path}: ${reason}`);
    }
    const original = defaults[id], value = parsed.data;
    if (value.id !== original.id || value.route !== original.route || value.proof.anchor !== original.proof.anchor
      || JSON.stringify(value.navigation.map(item => item.target)) !== JSON.stringify(original.navigation.map(item => item.target))
      || JSON.stringify(value.offers.map(item => item.key)) !== JSON.stringify(original.offers.map(item => item.key))
      || JSON.stringify(value.comments.quotes.map(item => item.key)) !== JSON.stringify(original.comments.quotes.map(item => item.key))) {
      throw new Error("Os destinos e identificadores das páginas devem ser preservados.");
    }
    result[id] = value;
  }
  return result;
}
export function validateMediaReferences(values: ContentValues, ids: Set<string>) {
  function walk(value: unknown) {
    if (Array.isArray(value)) return value.forEach(walk);
    if (!value || typeof value !== "object") return;
    const object = value as Record<string, unknown>;
    if (typeof object.src === "string" && object.src.startsWith("/api/media/") && !ids.has(object.src.slice("/api/media/".length))) {
      throw new Error("Uma imagem não está disponível na biblioteca. Escolha outra imagem.");
    }
    Object.values(object).forEach(walk);
  }
  walk(values);
}
