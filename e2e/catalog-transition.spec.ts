import { expect, test } from "@playwright/test";

test("catalogue transition preserves the document and does not replay the initial loader", async ({ page }) => {
  await page.goto("/links");
  await page.evaluate(() => document.body.dataset.navigationProof = "same-document");
  await page.getByRole("link", { name: /^Aulas e valores/ }).click();
  const overlay = page.locator("[data-catalog-overlay]");
  await expect(overlay).toHaveAttribute("data-phase", "covering");
  await expect(page).toHaveURL(/\/catalogo$/);
  await expect(overlay).toHaveAttribute("data-phase", "idle");
  await expect(page.locator("body")).toHaveAttribute("data-navigation-proof", "same-document");
  await expect(page.locator("main")).toHaveCount(1);
  await page.getByRole("link", { name: "Meus links", exact: true }).first().click();
  await expect(page).toHaveURL(/\/links$/);
  await expect(overlay).toHaveAttribute("data-phase", "idle");
});

test("a slow catalogue stays covered until the route becomes available", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/catalogo**", async route => { await gate; await route.continue(); });
  await page.goto("/links");
  await page.getByRole("link", { name: /^Aulas e valores/ }).click();
  await page.waitForTimeout(1700);
  await expect(page.locator("[data-catalog-overlay]")).toHaveAttribute("data-phase", "covering");
  release();
  await expect(page).toHaveURL(/\/catalogo$/);
  await expect(page.locator("[data-catalog-overlay]")).toHaveAttribute("data-phase", "idle");
});

test("catalogue opens without waiting for below-fold artwork", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/images/marca/acrilico-*", async route => { await gate; await route.continue(); });
  try {
    await page.goto("/links");
      await page.getByRole("link", { name: /^Aulas e valores/ }).click();
    await expect(page).toHaveURL(/\/catalogo$/);
    // Images stay blocked: opening must follow the route, not their downloads.
    await expect(page.locator("[data-catalog-overlay]")).toHaveAttribute("data-phase", "revealing", { timeout: 1500 });
    await expect(page.locator("main#conteudo")).not.toHaveAttribute("inert", "");
    await expect(page.locator("[data-catalog-overlay]")).toHaveAttribute("data-phase", "idle", { timeout: 1500 });
  } finally { release(); }
});

test("keyboard navigation does not wait for decorative route motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/links");
  const link = page.getByRole("link", { name: /^Aulas e valores/ });
  await link.focus();
  await link.press("Enter");
  await expect(page).toHaveURL(/\/catalogo$/);
  await expect(page.locator("[data-catalog-overlay]")).toHaveAttribute("data-phase", "idle");
});
