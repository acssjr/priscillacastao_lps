import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { writeConsent } from "@/lib/consent";
import { FeedbackLink } from "./FeedbackLink";

it("measures the click even when a page transition cancels the native navigation", async () => {
  localStorage.clear();
  writeConsent("accepted");
  window.dataLayer = [];
  const cancel = (event: Event) => event.preventDefault();
  document.addEventListener("click", cancel, true);
  render(<FeedbackLink href="/catalogo" feedback="Abrindo…" tracking={[{ name: "bio_link_click", link_id: "catalogo" }]}>Conheça as aulas</FeedbackLink>);
  await userEvent.click(screen.getByRole("link"));
  document.removeEventListener("click", cancel, true);
  expect(window.dataLayer).toEqual([expect.objectContaining({ event: "bio_link_click", link_id: "catalogo" })]);
});
