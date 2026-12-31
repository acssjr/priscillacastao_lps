import { PageContentSchema, type LandingImage, type PageContent } from "./schema";

/*
 * Text approved by Antônio on 30/12/2026. Prices never live here: {individual}, {pacote4} and {dupla} come from the panel.
 * WhatsApp messages open with what the person chose and leave the answers Priscilla needs to book.
 */
const DATES = "Melhores dias e horários:";
const PAIR_DATES = "Dias e horários bons pra dupla:";
const GROUP_DATES = "Dias e horários bons pro grupo:";
const ROLE = "Quero conduzir, ser conduzido(a) ou os dois?";
const EXPERIENCE = "Há quanto tempo danço:";
const PLACE = "Bairro que fica melhor pra mim:";
const contact = (cta: string, opening: string, ...answers: string[]) => ({ cta, message: [`Oi, Priscilla! ${opening}`, answers.join("\n")].filter(Boolean).join("\n\n") });

const image = (name: string, width: number, alt: string): LandingImage => ({ src: `/images/marca/${name}.webp`, width, height: 1560, alt });
const armsUp = image("ensaio-02", 1118, "Priscilla Castão sorrindo, com os braços para cima, em passo de dança");
const armOut = image("ensaio-01", 1500, "Priscilla Castão dançando descalça, com o braço estendido");
const smiling = image("ensaio-03", 1118, "Priscilla Castão descalça, sorrindo, ao lado de um banco de madeira");
/** Photos of Priscilla by herself, for the place of the pair. */
export const alone = [armOut, armsUp, smiling];
/** First frames of videos: see MOVING in CampaignPhoto. */
export const pair: LandingImage = { src: "/images/marca/conduz.webp", width: 900, height: 1366, alt: "Priscilla Castão dançando em dupla em uma aula" };
const party: LandingImage = { src: "/images/marca/baile-cor.webp", width: 900, height: 1600, alt: "Priscilla Castão dançando em dupla em um baile" };

const roles = "Pode vir sem par: eu ensino a conduzir e a ser conduzido.";
const note = "Abre o WhatsApp com a mensagem pronta. É só enviar.";
const roleOptions = [
  { title: "Conduzir", body: "Pra quem quer ser condutor ou condutora. Você aprende a propor o movimento com o corpo, sem empurrar nem puxar." },
  { title: "Ser conduzido", body: "Pra quem quer ser conduzida ou conduzido. Você aprende a escutar a proposta e a responder do seu jeito." },
  { title: "Os dois", body: "Dá pra aprender as duas funções. Quem conhece os dois lados entende melhor quem está dançando junto." },
];
const bothSides = "Tanto a posição de quem conduz quanto a de quem é conduzido. Por isso você não precisa trazer par pra aula.";
const lesson = {
  title: "Como é a sua aula",
  steps: [
    { title: "A gente começa dançando.", body: "Assim eu entendo de onde você parte." },
    { title: "Eu ajusto com você, na prática.", body: "Você sente no corpo, sem pressa." },
    { title: "Você leva exercícios pra casa.", body: "O treino continua até a próxima aula." },
  ],
};
const practiceTitle = "Essa foi a primeira aula de roots de Nanda.";
const comments: PageContent["comments"] = {
  title: "O que falam do meu jeito de ensinar",
  quotes: [
    { key: "nanda", quote: "O que eu aprendi nesse dia eu já coloquei em prática no baile 😌 Adorei a forma como você ensina e toda sua orientação fez muita diferença na minha percepção do meu corpo na hora de dançar e proporcionou um diálogo mais fluido.", name: "Nanda", source: "Aluna, em abril de 2026" },
    { key: "gibson", quote: "Se no on já dá pra aprender, imagina na aula", name: "Gibson", source: "No Instagram, em setembro de 2026" },
    { key: "bruno", quote: "Aquele processo maravilhoso da TRANSFERÊNCIA DE PESO. Ótima didática.", name: "Bruno", source: "No Instagram, em abril de 2026" },
  ],
};
const ball = { title: "Depois, tem o baile." };
const classesTitle = "Você vem só ou em dupla?";
const individual = { title: "Aula individual", unit: "por 1h de aula" };
const dupla = { title: "Aula em dupla", unit: "por 1h, valor pra dupla" };
const group = { lead: "Quer juntar um grupo?", cta: "Me chama que a gente conversa." };
const story = {
  title: "Minha trajetória",
  body: "Sou professora de forró universitário e roots. Meu trabalho parte da escuta e do respeito ao tempo de cada pessoa.",
  milestones: [
    { year: "2023", body: "Fui aprovada como monitora na Balancê, em Vitória da Conquista." },
    { year: "2025", body: "Virei professora na Balancê e comecei a dar aulas particulares." },
    { year: "2026", body: "Comecei as aulas particulares em Salvador." },
  ],
  ending: "E agora quero dançar com você.",
};
const questionsTitle = "Antes de começar";
const needPartner = { question: "Preciso levar um par?", answer: "Não. Eu ensino as duas funções, a de quem conduz e a de quem é conduzido, então faço o outro lado com você." };
const where = { question: "Onde são as aulas?", answer: "Em Salvador. Eu também dou aula na sua casa, e aí o deslocamento fica por sua conta. A gente combina o lugar na conversa." };
const cost = { question: "Quanto custa?", answer: "A aula individual de 1h custa {individual}, e o pacote com 4 aulas sai por {pacote4}. Em dupla, 1h custa {dupla} no total." };
const styles = "No universitário, a gente explora passos, giros e variações. No roots entram as sacadas, as caminhadas, as arrastadas e muito jogo de pernas.";
const farewellTitle = "Vamos dançar?";

const beginner: PageContent = {
  search: {
    title: "Aulas particulares de forró em Salvador | Priscilla Castão",
    description: "Aprenda forró do zero em aulas particulares com Priscilla Castão, em Salvador. Individual ou em dupla. Você não precisa levar par.",
    ogAlt: "Priscilla Castão, professora de forró em Salvador, sorrindo em passo de dança.",
  },
  opening: {
    title: "Venha aprender forró do zero, no seu ritmo.",
    body: "Eu sou Priscilla Castão. Na aula particular, eu danço com você e a gente vai no seu tempo, em Salvador.",
    roles, note, image: armsUp,
    ...contact("Quero minha primeira aula", "Quero marcar minha primeira aula de forró.", "Vou só ou com alguém?", DATES),
  },
  doubts: {
    title: "O que te impede de dançar?", note: "Toca no que parece com você.",
    options: [
      { label: "Nunca dancei.", title: "Todo mundo começa do zero.", body: "Eu dou aula pra quem está no zero absoluto. A gente parte da base, sem pressa, e só segue quando fizer sentido no seu corpo.", ...contact("Quero começar do zero", "Nunca dancei forró e quero começar do zero.", "O que me deu vontade de aprender:", DATES) },
      { label: "Tenho vergonha.", title: "O mais importante é que você já quer aprender.", body: "O forró é uma excelente ferramenta pra ir trabalhando a timidez. Na aula individual é só a gente: dá pra errar, rir e tentar de novo.", ...contact("Quero uma aula só minha", "Quero uma aula individual, no meu ritmo.", "Já dancei alguma vez?", DATES) },
      { label: "Não tenho par.", title: "Eu danço com você.", body: "Eu ensino a conduzir e a ser conduzido. Você escolhe o seu lado e eu faço o outro.", ...contact("Quero aprender sem par", "Não tenho par e quero aprender forró.", ROLE, DATES) },
      { label: "Não pego os passos.", title: "Não é sobre decorar passo.", body: "É sobre entender como funciona a transferência de peso. Quando você aprende isso, tudo muda.", ...contact("Quero entender a base", "Quero entender a base do forró, sem decorar passo.", "O que mais me confunde:", DATES) },
    ],
  },
  roles: { title: "Eu ensino os dois lados da dança.", body: bothSides, options: roleOptions, image: pair },
  approach: { title: "Dançar forró é descobrir novas formas de se expressar, se conectar e se sentir livre. Eu começo te escutando.", body: "" },
  // Priscilla still has to confirm that someone who never danced also starts by dancing.
  lesson: { shown: false, ...lesson },
  practice: {
    title: practiceTitle, body: "No roots tem sacada, caminhada, arrastada e muito jogo de pernas. A gente começa devagar e vai montando junto.",
    ...contact("Quero conhecer o roots", "Vi a aula de Nanda e quero conhecer o forró roots.", "Já dancei forró antes?", DATES),
  },
  comments, ball,
  classes: {
    title: classesTitle,
    individual: { ...individual, body: "A aula inteira é pra você. Você escolhe se quer conduzir ou ser conduzido, e eu faço o outro lado.", ...contact("Quero a aula individual", "Quero a aula individual de 1h ({individual}).", "Já dancei forró antes?", ROLE, DATES) },
    dupla: { ...dupla, body: "Pra vocês que querem aprender juntos. Eu acompanho cada pessoa de perto.", ...contact("A gente vem em dupla", "Quero a aula em dupla de 1h ({dupla} pra dupla).", "Alguém da dupla já dança?", PAIR_DATES) },
    group: { ...contact("", "Quero juntar um grupo pra aprender forró.", "Quantas pessoas:", "Alguém já dança?", GROUP_DATES), ...group },
  },
  story: { ...story, image: smiling },
  questions: {
    title: questionsTitle,
    items: [
      { question: "Preciso saber dançar?", answer: "Não. Eu dou aula pra quem está no zero absoluto e também pra quem já dança." },
      needPartner,
      { question: "Qual é a diferença entre universitário e roots?", answer: `${styles} Dá pra aprender separado ou misturar os dois, que é a dança híbrida.` },
      { question: "Posso aprender a conduzir e a ser conduzido?", answer: "Pode. Dá pra começar por um lado e depois conhecer o outro." },
      where, cost,
      { question: "Como eu começo?", answer: "Me chama no WhatsApp e me conta se você já dançou. A gente escolhe o formato, o dia e o lugar." },
    ],
  },
  farewell: {
    title: farewellTitle, body: "Me manda um oi e me diz qual dia fica bom pra você. Se nunca dançou, tá tudo certo.",
    ...contact("Escolher o dia da minha aula", "Já quero escolher o dia da minha primeira aula.", "Individual ou em dupla?", PLACE, DATES),
  },
  contacts: {
    header: contact("Fale comigo", "Vi sua página pra quem quer começar no forró e queria conversar antes de marcar.", "O que eu quero saber:"),
    floating: contact("Tirar uma dúvida", "Tô na sua página de aulas do zero e fiquei com uma dúvida:"),
  },
};

const dancer: PageContent = {
  search: {
    title: "Aprimore seu forró em Salvador | Priscilla Castão",
    description: "Já dança forró? Trabalhe base, musicalidade e conexão em aulas particulares com Priscilla Castão, em Salvador, individuais ou em dupla.",
    ogAlt: "Priscilla Castão, professora de forró em Salvador, sorrindo em frente a uma parede terracota.",
  },
  opening: {
    title: "Dê mais fluidez ao forró que você já dança.",
    body: "Eu danço com você, sinto onde trava e a gente ajusta na hora. Aulas particulares em Salvador.",
    roles, note, image: party,
    ...contact("Quero ajustar minha dança", "Já danço forró e quero ajustar minha dança com você.", EXPERIENCE, "O que quero melhorar:", DATES),
  },
  doubts: {
    title: "O que você quer melhorar?", note: "Toca no que parece com você.",
    options: [
      { label: "Danço travado.", title: "A fluidez vem da base.", body: "A gente olha o apoio do pé, o equilíbrio e a transferência de peso. É ali que um movimento se liga no outro.", ...contact("Quero soltar minha dança", "Sinto que danço travado e quero trabalhar a fluidez.", EXPERIENCE, "Onde mais trava:", DATES) },
      { label: "Danço sempre igual.", title: "Você já tem com o que brincar.", body: "Com os passos que você conhece, dá pra experimentar variações e montar as suas próprias sequências.", ...contact("Quero variar mais", "Danço sempre igual e quero variar mais.", "Passos que eu já uso:", DATES) },
      { label: "Perco a música.", title: "Primeiro escuta, depois faz.", body: "Giro, pausa, variação. A gente treina a escuta pra você escolher o que a música pede.", ...contact("Quero dançar a música", "Quero ouvir melhor a música enquanto danço.", EXPERIENCE, "Onde eu me perco na música:", DATES) },
      { label: "Falta conexão.", title: "Dançar junto é conversa.", body: "Eu danço com você e sinto como está a sua condução ou a sua resposta. A gente ajusta ali, na prática.", ...contact("Quero mais conexão", "Quero melhorar a conexão com quem dança comigo.", "Hoje eu conduzo, sou conduzido(a) ou os dois?", DATES) },
    ],
  },
  roles: { title: "Já pensou em dançar do outro lado?", body: "Eu ensino a conduzir e a ser conduzido. Você aprofunda a posição que já dança ou conhece a outra.", options: roleOptions, image: pair },
  approach: { title: "A aula começa com a gente dançando.", body: "Eu observo o que você já faz e o que está dificultando. A gente ajusta na prática, e você leva exercícios pra continuar treinando em casa." },
  lesson: { shown: true, ...lesson },
  practice: {
    title: practiceTitle, body: "No roots tem sacada, caminhada, arrastada e muito jogo de pernas. Dá pra levar isso pra dança que você já tem.",
    ...contact("Quero somar o roots", "Já danço forró e quero levar o roots pra minha dança.", "Estilo que danço hoje:", DATES),
  },
  comments, ball,
  classes: {
    title: classesTitle,
    individual: { ...individual, body: "Pra olhar com calma a sua dança. 4 aulas por {pacote4}, pra trabalhar um ponto de cada vez.", ...contact("Quero 1h na minha dança", "Já danço e quero a aula individual de 1h ({individual}).", "O que quero trabalhar:", ROLE, DATES) },
    dupla: { ...dupla, body: "Pra vocês que já dançam juntos e querem se entender melhor. Eu acompanho cada pessoa de perto.", ...contact("Queremos dançar melhor", "A gente já dança e quer a aula em dupla de 1h ({dupla} pra dupla).", "O que a gente quer melhorar:", PAIR_DATES) },
    group: { ...contact("", "Tenho um grupo que já dança e quer uma aula com você.", "Quantas pessoas:", "O que o grupo quer melhorar:", GROUP_DATES), ...group },
  },
  story: { ...story, image: smiling },
  questions: {
    title: questionsTitle,
    items: [
      { question: "Tenho só a base. Essa aula é pra mim?", answer: "É. Se você já começou a dançar e quer se desenvolver, a gente parte do que você já sabe. Se nunca dançou, também dou aula do zero." },
      { question: "Já faço aula em grupo. O que muda na particular?", answer: "Na turma, a atenção se divide. Aqui é 1h olhando só pra sua dança." },
      { question: "Vou aprender passos novos?", answer: "Se ampliar o repertório é o que você quer, a gente trabalha isso. Me conta na conversa. A base, a escuta da música e a conexão entram junto." },
      needPartner, where, cost,
      { question: "Como eu começo?", answer: "Me chama no WhatsApp e me conta o que você já dança e o que quer melhorar. A gente escolhe o formato, o dia e o lugar." },
    ],
  },
  farewell: {
    title: farewellTitle, body: "Me conta o que você já dança e o que quer melhorar. A mensagem já vai começada, é só completar.",
    ...contact("Marcar minha aula", "Já danço e quero marcar uma aula particular.", "Individual ou em dupla?", "O que quero melhorar primeiro:", PLACE, DATES),
  },
  contacts: {
    header: contact("Fale comigo", "Já danço forró e queria conversar antes de marcar uma aula.", "O que eu quero saber:"),
    floating: contact("Tirar uma dúvida", "Tô na sua página pra quem já dança e fiquei com uma dúvida:"),
  },
};

const roots: PageContent = {
  search: {
    title: "Aulas de forró roots em Salvador | Priscilla Castão",
    description: "Aulas particulares de forró roots em Salvador, do primeiro passo ao jogo de pernas. Para todos os níveis, individual ou em dupla.",
    ogAlt: "Priscilla Castão, professora de forró roots em Salvador, dançando descalça.",
  },
  opening: {
    title: "Forró roots, do primeiro passo ao jogo de pernas.",
    body: "Sacada, caminhada, arrastada: a gente monta uma por uma, no seu nível. Aulas particulares em Salvador.",
    roles, note, image: armOut,
    ...contact("Quero aprender roots", "Quero aprender forró roots com você.", "Já danço roots, outro estilo ou nunca dancei?", DATES),
  },
  doubts: {
    title: "Em que momento você está?", note: "Toca no que parece com você.",
    options: [
      { label: "Nunca dancei.", title: "Dá pra começar pelo roots.", body: "A gente parte do peso, do equilíbrio e do jeito de pisar. Você pode repetir quantas vezes precisar.", ...contact("Começar pelo roots", "Nunca dancei e quero começar direto pelo roots.", "Vou só ou com alguém?", DATES) },
      { label: "Danço outro estilo.", title: "Traz o que você já sabe.", body: "Você me mostra como dança hoje e a gente vê juntos o que muda no roots.", ...contact("Quero passar pro roots", "Danço outro estilo e quero aprender roots.", "Estilo que danço hoje:", EXPERIENCE, DATES) },
      { label: "Enrolo as pernas.", title: "Primeiro o peso, depois a perna.", body: "Não é sobre decorar passo. É sobre entender como funciona a transferência de peso.", ...contact("Quero soltar as pernas", "Quero treinar o jogo de pernas do roots.", "Movimento que mais me enrola:", DATES) },
      { label: "Já danço roots.", title: "Então vamos pros detalhes.", body: "Jogo de pernas, conexão entre tronco e quadril, musicalidade. Você escolhe o que quer aprofundar.", ...contact("Quero ir pros detalhes", "Já danço roots e quero ir pros detalhes.", EXPERIENCE, "O que quero aprofundar:", DATES) },
    ],
  },
  roles: { title: "No roots, eu também ensino os dois lados.", body: bothSides, options: roleOptions, image: pair },
  approach: { title: "No roots tem sacada, caminhada, arrastada e muito jogo de pernas.", body: "A aula parte de onde você está. A gente começa devagar e vai montando junto." },
  // Priscilla still has to confirm that someone who never danced also starts by dancing.
  lesson: { shown: false, ...lesson },
  practice: {
    title: practiceTitle, body: "E ela contou que já colocou em prática no baile. A sua primeira pode ser a próxima.",
    ...contact("Quero aprender roots", "Vi a aula de Nanda e quero uma aula de roots assim.", "Minha experiência no roots:", DATES),
  },
  comments, ball,
  classes: {
    title: classesTitle,
    individual: { ...individual, body: "A aula inteira é pra você, no seu nível. Você escolhe se quer conduzir ou ser conduzido, e eu faço o outro lado.", ...contact("Quero roots individual", "Quero a aula individual de roots, 1h ({individual}).", "Minha experiência no roots:", ROLE, DATES) },
    dupla: { ...dupla, body: "Pra vocês que querem dançar roots juntos. Eu acompanho cada pessoa de perto.", ...contact("Quero roots em dupla", "Quero a aula de roots em dupla, 1h ({dupla} pra dupla).", "Experiência de cada pessoa:", PAIR_DATES) },
    group: { ...contact("", "Quero juntar um grupo pra uma aula de roots.", "Quantas pessoas:", "Alguém já dança roots?", GROUP_DATES), ...group },
  },
  story: { ...story, image: smiling },
  questions: {
    title: questionsTitle,
    items: [
      { question: "Nunca dancei roots. Posso fazer a aula?", answer: "Pode. Eu dou aula pra quem está começando e a gente parte da base." },
      { question: "Danço outro estilo. Preciso recomeçar do zero?", answer: "Depende do que você já dança. Me conta sua experiência e a gente vê por onde faz sentido começar." },
      { question: "Qual é a diferença entre roots e universitário?", answer: `${styles} Dá pra misturar os dois, que é a dança híbrida.` },
      needPartner, where, cost,
      { question: "Como eu começo?", answer: "Me chama no WhatsApp e me conta se você já dança roots. A gente escolhe o formato, o dia e o lugar." },
    ],
  },
  farewell: {
    title: farewellTitle, body: "Me manda um oi e me conta se você já dança roots. A mensagem já vai começada, é só completar.",
    ...contact("Escolher o dia do roots", "Já quero escolher o dia da minha aula de roots.", "Individual ou em dupla?", PLACE, DATES),
  },
  contacts: {
    header: contact("Fale comigo", "Vi sua página de forró roots e queria conversar antes de marcar.", "O que eu quero saber:"),
    floating: contact("Tirar uma dúvida", "Tô na sua página de roots e fiquei com uma dúvida:"),
  },
};

export const pageContent = {
  "forro-do-zero": PageContentSchema.parse(beginner),
  "forro-evolucao": PageContentSchema.parse(dancer),
  "forro-roots": PageContentSchema.parse(roots),
};
export const pageBlocks = Object.keys(PageContentSchema.shape) as (keyof PageContent)[];
