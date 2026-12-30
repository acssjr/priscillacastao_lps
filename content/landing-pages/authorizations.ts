/**
 * People who appear on the pages. Turn one off and its block leaves the page without a gap.
 * None of them had confirmed in writing on 30/12/2026: this is a blocker for publishing, not for the preview.
 */
export const authorizations = {
  /** Nanda's first roots class: the "practice" block and the same video inside the doubts. */
  nandaLesson: true,
  /** Comments, by person. */
  nanda: true,
  gibson: true,
  bruno: true,
  /** The dance partner in the photo of the two sides of the dance (already published). Off: Priscilla alone. */
  partner: true,
};
export type Authorizations = typeof authorizations;
export type Person = "nanda" | "gibson" | "bruno";
