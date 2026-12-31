import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = ["/", "/evolua-no-forro", "/forro-roots"];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("priscilla-tracking-consent-2", "rejected"));
});

for (const path of pages) {
  test(`${path} fits every width, with the contact on the first screen`, async ({ page }) => {
    for (const [width, height] of [[320, 640], [360, 740], [390, 844], [768, 1024], [1024, 720], [1280, 720], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px`).toBe(true);
      const box = (await page.locator('#inicio a[href*="wa.me"]').boundingBox())!;
      expect(box.y + box.height, `button at ${width}x${height}`).toBeLessThanOrEqual(height);
      // Nothing inside the answer may be cut by its card, whichever sentence is chosen.
      const cut = await page.locator("[role=tabpanel]").evaluateAll((panels) => panels.filter((panel) => {
        const card = panel.parentElement!.getBoundingClientRect(), tabs = document.querySelector("[role=tablist]")!.getBoundingClientRect(), box = panel.getBoundingClientRect();
        return box.right > card.right + 1 || panel.scrollWidth > panel.clientWidth + 1 || card.top < tabs.bottom;
      }).length);
      expect(cut, `answers at ${width}px`).toBe(0);
    }
  });

  test(`${path} has no serious accessibility problem`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    for (const tab of await page.getByRole("tab").all()) {
      await tab.click();
      expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join()}`)).toEqual([]);
    }
  });
}

test("every control reached with Tab is visible and shows focus without an outer ring", async ({ page }) => {
  await page.goto("/");
  await page.locator("main a").first().focus();
  const problems: string[] = [];
  for (let step = 0; step < 45; step++) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(40);
    const found = await page.evaluate(() => {
      const node = document.activeElement as HTMLElement;
      if (!node.closest("main")) return "";
      const box = node.getClientRects()[0], style = getComputedStyle(node);
      const name = node.textContent!.trim() || node.getAttribute("aria-label");
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      if (!hit || !(node.contains(hit) || hit.contains(node))) return `${name}: covered`;
      return style.outlineStyle === "none" ? undefined : `${name}: ring`;
    });
    if (found === "") break;
    if (found) problems.push(found);
  }
  expect(problems).toEqual([]);
});

for (const path of pages) test(`${path} on the first visit: the cookie notice never covers the contact, and nothing jumps`, async ({ browser, baseURL }) => {
  for (const [width, height] of [[320, 568], [360, 560], [360, 640], [360, 800], [390, 664], [390, 844], [540, 360], [667, 375], [844, 390], [915, 412], [932, 430], [768, 1024], [1280, 720]]) {
    const page = await browser.newPage({ baseURL, viewport: { width, height } });
    // Where the contact is at the first paint, before the notice opens.
    await page.addInitScript(() => {
      const look = () => {
        const contact = document.querySelector('#inicio a[href*="wa.me"]');
        if (contact && document.styleSheets.length) Object.assign(window, { padding: getComputedStyle(contact.closest("[data-hides-contact]")!).paddingBottom });
        else requestAnimationFrame(look);
      };
      look();
    });
    await page.goto(path);
    const notice = page.getByRole("region", { name: "Aviso de cookies" }), contact = page.locator('#inicio a[href*="wa.me"]');
    await expect(notice).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { padding: string }).padding), `room before the notice opens, ${path} at ${width}x${height}`)
      .toBe(await contact.evaluate((node) => getComputedStyle(node.closest("[data-hides-contact]")!).paddingBottom));
    const before = (await contact.boundingBox())!, box = (await notice.boundingBox())!;
    expect(before.y + before.height <= box.y || before.x + before.width <= box.x, `${path} at ${width}x${height}`).toBe(true);
    for (const button of await notice.getByRole("button").all()) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await notice.getByRole("button", { name: "Recusar" }).click();
    await expect(notice).toHaveCount(0);
    expect((await contact.boundingBox())!.y).toBeCloseTo(before.y, 0);
    await page.close();
  }
});

test("a browser that blocks storage can still answer the notice, which leaves the contact free", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } }));
  await page.goto("/");
  const notice = page.getByRole("region", { name: "Aviso de cookies" }), contact = (await page.locator('#inicio a[href*="wa.me"]').boundingBox())!;
  expect(contact.y + contact.height).toBeLessThanOrEqual((await notice.boundingBox())!.y);
  await notice.getByRole("button", { name: "Recusar" }).click();
  await expect(notice).toHaveCount(0);
});

test("old links to the sections still land on them", async ({ page }) => {
  for (const id of ["metodo", "depoimentos", "aulas", "sobre", "duvidas"]) {
    await page.goto("about:blank");
    await page.goto(`/#${id}`);
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
});

test("the scene of a sentence loads only when it is chosen, and keeps playing", async ({ page }) => {
  // Read from the page: WebKit does not report media requests.
  const loaded = () => page.locator("#momento video").evaluateAll((videos) => (videos as HTMLVideoElement[]).map((video) => video.currentSrc).filter(Boolean));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator("#momento").getByRole("tablist").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await expect.poll(loaded).toEqual([expect.stringContaining("turma")]);
  await page.getByRole("tab", { name: "Tenho vergonha." }).click();
  await expect.poll(loaded).toEqual([expect.stringContaining("turma"), expect.stringContaining("timidez")]);
  // A browser that announces AV1 without decoding it must end up in the H.264 file.
  await page.waitForTimeout(4000);
  expect(await page.locator("#momento video").evaluateAll((videos) => (videos as HTMLVideoElement[]).filter((video) => video.currentSrc.includes("timidez") && (video.error || video.paused)).length)).toBe(0);
});

test("the opening video and the dance floor can be paused, and stay still with reduced motion", async ({ browser, baseURL }) => {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    const page = await browser.newPage({ baseURL, reducedMotion, viewport: { width: 390, height: 844 } });
    await page.addInitScript(() => localStorage.setItem("priscilla-tracking-consent-2", "rejected"));
    await page.goto("/evolua-no-forro");
    for (const [place, visible] of [["#inicio", 1], ["#baile", 2]] as const) {
      const playing = () => page.locator(`${place} video`).evaluateAll((videos) => (videos as HTMLVideoElement[]).filter((video) => !video.paused).length);
      await page.locator(`${place} video`).first().scrollIntoViewIfNeeded();
      const button = page.locator(place).getByRole("button", { name: /vídeo/ });
      if (reducedMotion === "reduce") {
        await expect(button).toHaveAccessibleName(/^Tocar/);
        expect(await page.locator(`${place} video`).evaluateAll((videos) => (videos as HTMLVideoElement[]).map((video) => video.currentSrc).join(""))).toBe("");
        await button.click();
      }
      await expect.poll(playing, { message: place }).toBe(visible);
      await button.click();
      await expect.poll(playing, { message: place }).toBe(0);
    }
    await page.close();
  }
});

test("every public page ends with one credit, linked only where the visitor may leave", async ({ page }) => {
  const linked = ["/catalogo", "/catalogo/estudos-cursos", "/links", "/politica-de-privacidade", "/pagina-que-nao-existe"];
  for (const path of [...pages, "/agendar", ...linked]) for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(path);
    const credit = page.getByText("Site desenvolvido por Antônio Júnior");
    await expect(credit, path).toHaveCount(1);
    await expect(credit.getByRole("link"), path).toHaveCount(linked.includes(path) ? 1 : 0);
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect(credit, path).toBeInViewport({ ratio: 1 });
    // Nothing of the page's text comes after it, and nothing floats over it.
    expect(await credit.evaluate((node) => {
      const box = node.getBoundingClientRect(), range = document.createRange();
      range.selectNodeContents(node);
      const text = range.getBoundingClientRect(), hit = document.elementFromPoint(text.right - 4, text.top + text.height / 2);
      const later = [...document.querySelectorAll("main :is(p, a, button, h2, li)")].filter((other) => !node.contains(other) && !other.closest("[data-shown]") && other.getClientRects().length && other.getBoundingClientRect().top >= box.bottom);
      return { free: node.contains(hit), later: later.length, fits: document.documentElement.scrollWidth <= innerWidth };
    }), `${path} at ${width}px`).toEqual({ free: true, later: 0, fits: true });
  }
});
