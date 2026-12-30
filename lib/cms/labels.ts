// Kept apart from the catalogue: public pages import this, and must not download the validator with it.
const labels: Record<string, string> = {
  title: "Título", body: "Texto", note: "Observação", image: "Foto", src: "Imagem", alt: "Descrição da imagem",
  cta: "Texto do botão", message: "Mensagem do WhatsApp", roles: "Frase sobre conduzir e ser conduzido", options: "Opções", label: "Frase para tocar",
  shown: "Mostrar os três passos da aula", steps: "Passos", quotes: "Comentários", quote: "Comentário", name: "Nome", source: "De onde veio",
  individual: "Aula individual", dupla: "Aula em dupla", group: "Grupo", unit: "Texto junto do preço", lead: "Pergunta",
  milestones: "Anos", year: "Ano", ending: "Frase final", items: "Perguntas", question: "Pergunta", answer: "Resposta",
  header: "Botão do topo", floating: "Botão flutuante", phone: "WhatsApp", instagram: "Link do Instagram", whatsapp: "WhatsApp",
  description: "Descrição para busca", ogAlt: "Descrição para compartilhamento",
};
export function fieldLabel(key: string) { return labels[key] || key; }
