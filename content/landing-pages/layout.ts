import type { Person } from "./authorizations";
import type { CampaignId } from "./registry";

/** What fills each doubt: a silent video and a blurred version of it behind. `phone`: framing on phones, for a face that must stay above the answer. */
export type Scene = { video: string; label: string; position: string; phone?: string };

const group: Scene = { video: "turma", label: "Priscilla em uma aula com a turma", position: "50% 10%" };
/** She answers someone who wrote "sou tímido", so it only fits that doubt. */
const shy: Scene = { video: "timidez", label: "Priscilla fala sobre timidez", position: "50% 0%", phone: "50% 33%" };
const embrace: Scene = { video: "abraco", label: "Priscilla dançando abraçada", position: "70% 40%" };
const feet: Scene = { video: "passos-pe", label: "passos de forró, de perto", position: "50% 60%" };
const opening: Scene = { video: "inauguracao", label: "um casal dança em um baile", position: "50% 30%" };
const footwork: Scene = { video: "itaunas", label: "jogo de pernas em um baile", position: "50% 30%" };

type Layout = {
  /** "side": text at the foot of the photo on phones. "invite": text first, photo below. */
  cover: "side" | "invite";
  scenes: [Scene, Scene, Scene, Scene];
  /** The filmed class goes up to right after the doubts. */
  practiceFirst?: boolean;
  /** A comment told inside the answer it proves, instead of in the pile. */
  quote?: { option: number; person: Person };
  questionsPhoto: { src: string; width: number; height: number };
};

const armOut = { src: "/images/marca/ensaio-01.webp", width: 1500, height: 1560 }, armsUp = { src: "/images/marca/ensaio-02.webp", width: 1118, height: 1560 };

export const pageLayout: Record<CampaignId, Layout> = {
  "forro-do-zero": { cover: "side", scenes: [group, shy, embrace, feet], quote: { option: 3, person: "bruno" }, questionsPhoto: armOut },
  "forro-evolucao": { cover: "side", scenes: [feet, opening, group, embrace], questionsPhoto: armsUp },
  "forro-roots": { cover: "invite", scenes: [group, opening, feet, footwork], practiceFirst: true, questionsPhoto: armsUp },
};
