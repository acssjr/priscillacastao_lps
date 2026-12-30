import type { Authorizations, Person } from "./authorizations";
import type { CampaignId } from "./registry";

/** What fills each doubt. `glow` is a blurred version of the same picture. */
export type Scene = { glow: string; position: string; /** Framing on phones, for a picture whose face must stay above the answer. */ phone?: string } & ({ video: string; label: string } | { photo: string; width: number; height: number });

const glow = (name: string) => `/images/marca/luz-${name}.webp`;
const portrait: Scene = { photo: "/images/priscilla-castao-instagram-DYf07MJEQ9z-01.webp", width: 900, height: 1200, glow: glow("retrato"), position: "42% 20%" };
const armsUp: Scene = { photo: "/images/marca/ensaio-02.webp", width: 1118, height: 1560, glow: glow("ensaio"), position: "50% 20%" };
const armOut: Scene = { photo: "/images/marca/ensaio-01.webp", width: 1500, height: 1560, glow: glow("ensaio"), position: "62% 30%" };
/** She answers someone who wrote "sou tímido", so it only fits that doubt. */
const shy: Scene = { video: "timidez", label: "Priscilla fala sobre timidez", glow: glow("timidez"), position: "50% 0%", phone: "50% 33%" };
const feet: Scene = { video: "passos-pe", label: "passos de forró, de perto", glow: glow("passos-pe"), position: "50% 60%" };
const lesson: Scene = { video: "aula-roots", label: "trecho de uma aula de forró", glow: glow("aula-roots"), position: "50% 10%" };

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

/*
 * Rodada 9 used videos that show students, dance partners and strangers (turma, abraço, conduz, bailes). The repository is
 * public, so those files only come in after each person agrees. Until then these scenes use Priscilla alone or files already published.
 */
export function pageLayout(id: CampaignId, allowed: Authorizations): Layout {
  const withStudent = allowed.nandaLesson ? lesson : armsUp;
  const layouts: Record<CampaignId, Layout> = {
    "forro-do-zero": {
      cover: "side", scenes: [portrait, shy, withStudent, feet], quote: { option: 3, person: "bruno" },
      questionsPhoto: { src: "/images/marca/ensaio-01.webp", width: 1500, height: 1560 },
    },
    "forro-evolucao": {
      cover: "side", scenes: [feet, armOut, armsUp, allowed.nandaLesson ? lesson : portrait],
      questionsPhoto: { src: "/images/marca/ensaio-02.webp", width: 1118, height: 1560 },
    },
    "forro-roots": {
      cover: "invite", scenes: [portrait, armsUp, feet, allowed.nandaLesson ? lesson : armOut], practiceFirst: true,
      questionsPhoto: { src: "/images/marca/ensaio-02.webp", width: 1118, height: 1560 },
    },
  };
  return layouts[id];
}
