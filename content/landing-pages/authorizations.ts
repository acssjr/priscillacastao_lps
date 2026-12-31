/**
 * People who appear on the pages. All of them authorised it, as Antônio confirmed on 30/12/2026.
 * If someone changes their mind, turn them off here: their block leaves the page without a gap.
 */
export const authorizations = {
  /** Nanda's first roots class: the "practice" block. */
  nandaLesson: true,
  /** Comments, by person. */
  nanda: true,
  gibson: true,
  bruno: true,
  /** The dance partner in the video of the two sides of the dance. Off: a photo of Priscilla alone. */
  partner: true,
};
export type Authorizations = typeof authorizations;
export type Person = "nanda" | "gibson" | "bruno";
