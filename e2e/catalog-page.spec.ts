import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("priscilla-tracking-consent-2", "rejected"));
});

for (const path of ["/links", "/catalogo"]) {
  test(`${path} fits every width and reserves no space for a scrollbar`, async ({ page }) => {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px`).toBe(true);
      expect(await page.evaluate(() => document.documentElement.clientWidth === innerWidth), `${width}px`).toBe(true);
    }
  });
}

test("every WhatsApp button has its own label and its own message", async ({ page }) => {
  await page.goto("/catalogo");
  const buttons = await page.locator('a[href*="wa.me"]').evaluateAll((links) => links.map((link) => ({
    label: link.textContent!.trim(), message: new URL((link as HTMLAnchorElement).href).searchParams.get("text"),
  })));
  expect(buttons.length).toBeGreaterThan(5);
  expect(new Set(buttons.map(({ label }) => label)).size).toBe(buttons.length);
  expect(new Set(buttons.map(({ message }) => message)).size).toBe(buttons.length);
});

test("a price on the first screen travels to its format instead of jumping", async ({ page }) => {
  await page.goto("/catalogo");
  await page.waitForLoadState("networkidle");
  const positions = await page.evaluate(async () => {
    const seen: number[] = [];
    document.querySelector<HTMLAnchorElement>('nav a[href="#grupo"]')!.click();
    for (const start = performance.now(); performance.now() - start < 1700;) {
      await new Promise(requestAnimationFrame);
      seen.push(scrollY);
    }
    return seen;
  });
  const end = positions.at(-1)!;
  expect(positions.filter((y) => y > 5 && y < end - 5).length).toBeGreaterThan(5);
  await expect(page).toHaveURL(/#grupo$/);
  await expect(page.locator("#grupo")).toBeInViewport();
  await expect(page.locator("#grupo")).toBeFocused();
});

test("reduced motion goes straight to the format", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/catalogo");
  await page.locator('nav a[href="#dupla"]').click();
  await expect(page.locator("#dupla")).toBeInViewport();
  await expect(page).toHaveURL(/#dupla$/);
});

test("the class video can be paused", async ({ page }) => {
  await page.goto("/catalogo");
  const video = page.locator("#como-sao video");
  await video.scrollIntoViewIfNeeded();
  await expect.poll(() => video.evaluate((node: HTMLVideoElement) => node.paused)).toBe(false);
  await page.locator("#como-sao").getByRole("button").click();
  await expect.poll(() => video.evaluate((node: HTMLVideoElement) => node.paused)).toBe(true);
});

test("questions open one at a time", async ({ page }) => {
  await page.goto("/catalogo");
  const questions = page.locator("#duvidas details");
  await questions.nth(1).locator("summary").click();
  await questions.nth(3).locator("summary").click();
  await expect(page.locator("#duvidas details[open]")).toHaveCount(1);
  await expect(questions.nth(3).locator("p")).toBeVisible();
});

test("the floating contact appears between two prices, never next to another contact", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/catalogo");
  const floating = page.getByRole("link", { name: "Tirar uma dúvida" });
  await expect(floating).toBeHidden();
  await page.locator("#formats-title").evaluate((node) => scrollTo({ top: node.getBoundingClientRect().top + scrollY - 40, behavior: "instant" }));
  const near = await page.locator("#individual a").first().evaluate((node) => node.getBoundingClientRect().top < innerHeight);
  await expect(floating).toBeVisible({ visible: !near });
  await page.locator("#individual a").first().scrollIntoViewIfNeeded();
  await expect(floating).toBeHidden();
});
