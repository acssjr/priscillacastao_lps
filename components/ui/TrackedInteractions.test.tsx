import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { writeConsent } from "@/lib/consent";
import { TrackedExternalLink } from "./TrackedExternalLink";

beforeEach(() => {
  localStorage.clear();
  window.dataLayer = [];
  writeConsent("accepted");
});

it("tracks proof access without removing native link behavior", async () => {
  render(
    <main data-campaign="forro-do-zero">
      <TrackedExternalLink href="https://www.instagram.com/p/example/">Ver publicação</TrackedExternalLink>
    </main>,
  );
  const link = screen.getByRole("link", { name: "Ver publicação" });
  expect(link).toHaveAttribute("href", "https://www.instagram.com/p/example/");
  link.addEventListener("click", (event) => event.preventDefault(), { once: true });
  await userEvent.click(link);
  expect(window.dataLayer).toContainEqual({
    event: "proof_open",
    page_type: "landing",
    audience: "iniciante",
    source: "instagram",
  });
});
