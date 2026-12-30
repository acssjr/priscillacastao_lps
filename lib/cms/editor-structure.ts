import type { LandingCampaign } from "@/content/landing-pages/schema";
import { editableKeys, fieldLabel, protectedKeys, sections } from "./catalog";
export type FieldPath = (string | number)[];
export function getAt(object: unknown, path: FieldPath): unknown {
  return path.reduce<unknown>((node,key) => node && typeof node === "object" ? (node as Record<string | number,unknown>)[key] : undefined, object);
}
export function setAt<T>(object: T, path: FieldPath, value: unknown): T {
  const next = structuredClone(object);
  let node = next as Record<string | number,unknown>;
  for (const key of path.slice(0,-1)) node = node[key] as typeof node;
  node[path.at(-1)!] = value;
  return next;
}
export function pathFromId(id: string): FieldPath { return id.split(".").map(key => /^\d+$/.test(key) ? Number(key) : key); }
export function editableField(campaign: LandingCampaign, id: unknown) {
  if (typeof id !== "string" || id.length > 180) return null;
  const path = pathFromId(id);
  if (!sections.some(section => editableKeys(section.id).includes(String(path[0]))) || path.at(-1) === "src" || path.some(key => ["__proto__","constructor","prototype"].includes(String(key))) || path.some(key => protectedKeys.has(String(key)) && key !== "position")) return null;
  const value = getAt(campaign,path);
  if (typeof value === "string") return { path, value, kind: "text" as const, label: path.map(key => typeof key === "number" ? String(key+1) : fieldLabel(key)).join(" · ") };
  if (value && typeof value === "object" && "src" in value) return { path, value, kind: "image" as const, label: fieldLabel(String(path.at(-1))) };
  return null;
}
export function sectionForField(id: string) { return sections.find(section => editableKeys(section.id).includes(id.split(".")[0]))?.id || "opening"; }
export function editorGroups(section: string): { title: string; paths: FieldPath[] }[] {
  const group = (title: string, root: string, keys: string[]) => ({title,paths:keys.map(key => [root,key])});
  const button = (root: string) => group("Botão e mensagem do WhatsApp",root,["cta","message"]);
  switch (section) {
    case "opening": return [group("Mensagem principal","opening",["title","body","roles"]),group("Botão e mensagem do WhatsApp","opening",["cta","message","note"]),group("Foto e enquadramento","opening",["image"])];
    case "doubts": return [group("Mensagem principal","doubts",["title","note"]),group("Frases e respostas","doubts",["options"])];
    case "roles": return [group("Mensagem principal","roles",["title","body"]),group("Conduzir, ser conduzido e os dois","roles",["options"]),group("Foto e enquadramento","roles",["image"])];
    case "approach": return [group("Frase grande","approach",["title","body"]),group("Como é a sua aula, em três passos","lesson",["shown","title","steps"])];
    case "practice": return [group("Mensagem principal","practice",["title","body"]),button("practice")];
    case "comments": return [group("Mensagem principal","comments",["title"]),group("Comentários","comments",["quotes"])];
    case "ball": return [group("Mensagem principal","ball",["title"])];
    case "classes": return [group("Mensagem principal","classes",["title"]),group("Aulas","classes",["individual","dupla"]),group("Grupo","classes",["group"])];
    case "story": return [group("Apresentação de Priscilla","story",["title","body","ending"]),group("Anos","story",["milestones"]),group("Foto e enquadramento","story",["image"])];
    case "questions": return [group("Apresentação das dúvidas","questions",["title"]),group("Perguntas e respostas","questions",["items"])];
    case "farewell": return [group("Mensagem principal","farewell",["title","body"]),button("farewell")];
    case "contact": return [group("WhatsApp","whatsapp",["phone"]),{title:"Instagram",paths:[["instagram"]]},group("Botões do topo e flutuante","contacts",["header","floating"])];
    default: return [group("Busca e compartilhamento","search",["title","description","ogAlt"])];
  }
}
