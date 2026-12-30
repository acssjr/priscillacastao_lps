import { parsePrice } from "@/lib/analytics";
import type { CatalogItemId } from "@/lib/analytics";

/** Texts of /catalogo, in Priscilla's own voice. Prices never live here: they come from the panel. */
export const lessonSteps = [
  { title: "A gente começa dançando.", text: "Assim eu vejo o que você já faz e o que está dificultando." },
  { title: "Eu ajusto com você, na prática.", text: "A gente cuida do que você já sabe e experimenta passos novos, no seu nível." },
  { title: "Você leva exercícios pra casa.", text: "Assim o treino continua até a próxima aula." },
];

export const themeCourses: Array<{ id: CatalogItemId; title: string; text: string; art: { src: string; width: number; height: number } }> = [
  { id: "curso-consciencia-corporal", title: "Consciência corporal", text: "Pra perceber melhor os seus movimentos e dançar com mais controle.", art: { src: "/images/marca/acrilico-pandeiro.webp", width: 640, height: 519 } },
  { id: "curso-musicalidade", title: "Musicalidade", text: "Pra treinar a escuta e variar a dança com o que a música pede.", art: { src: "/images/marca/acrilico-triangulo.webp", width: 565, height: 640 } },
  { id: "curso-autonomia", title: "Autonomia e criatividade", text: "Pra combinar os passos que você já conhece e criar as suas sequências.", art: { src: "/images/marca/acrilico-sanfona.webp", width: 640, height: 369 } },
];

export const catalogQuestions = [
  { id: "aula-ou-curso", question: "Qual é a diferença entre aula e curso?", answer: "Na aula, a gente trabalha o que você precisa naquele dia. O curso tem 1h e um tema só: consciência corporal, musicalidade ou autonomia e criatividade." },
  { id: "par", question: "Preciso levar um par?", answer: "Pra aula individual, não. Eu ensino a conduzir e a ser conduzido, então faço o outro lado com você." },
  { id: "hibrida", question: "O que é dança híbrida?", answer: "É o forró roots junto com o universitário. A gente combina os dois estilos na sua prática." },
  { id: "local", question: "Onde são as aulas?", answer: "Em Salvador. O lugar a gente combina na conversa." },
  { id: "em-casa", question: "Você dá aula na minha casa?", answer: "Dou. O deslocamento fica por sua conta, e a gente combina o valor antes de marcar." },
  { id: "marcar", question: "Como eu marco?", answer: "Escolhe um formato aqui na página e toca no botão. A mensagem já vai começada, é só completar e me enviar." },
  { id: "valores", question: "Os valores podem mudar?", answer: "Podem. Vale o que eu te confirmar na conversa, antes de a gente fechar." },
];

/** What each person pays in a group of four, only when the panel price can be read as a number. */
export function groupShare(amount: string): string | undefined {
  const total = parsePrice(amount);
  if (total === undefined) return undefined;
  const share = Math.round(total * 25) / 100;
  return `R$\u00a0${Number.isInteger(share) ? share : share.toFixed(2).replace(".", ",")}`;
}
