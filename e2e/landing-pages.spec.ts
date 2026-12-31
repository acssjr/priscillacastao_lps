import http from "node:http";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const pages = ["/", "/evolua-no-forro", "/forro-roots"];

/**
 * For the tests that go through many sizes. Leaving a page while it fetches a photo can lock that photo in the image
 * optimizer of `next start`, and then "load" never comes. These tests measure layout, which needs the styles and the fonts.
 */
async function open(page: Page, path: string, size?: { width: number; height: number }) {
  if (size) { await page.goto("about:blank"); await page.setViewportSize(size); }
  await page.goto(path, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => document.fonts.ready);
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("priscilla-tracking-consent-2", "rejected"));
});

for (const path of pages) {
  test(`${path} fits every width, with the contact on the first screen`, async ({ page }) => {
    for (const [width, height] of [[320, 640], [360, 740], [390, 844], [768, 1024], [1024, 720], [1280, 720], [1440, 900]]) {
      await open(page, path, { width, height });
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
    await open(page, path);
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
  const linked = ["/catalogo", "/catalogo/estudos-cursos", "/links", "/bio", "/politica-de-privacidade", "/pagina-que-nao-existe"];
  for (const path of [...pages, "/agendar", ...linked]) for (const width of [390, 1440]) {
    await open(page, path, { width, height: 844 });
    const credit = page.locator("[data-credit]");
    await expect(credit, path).toHaveCount(1);
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect(credit, path).toBeInViewport({ ratio: 1 });

    // Check full order, official SVGs, and link rules.
    const link = credit.getByRole("link");
    if (linked.includes(path)) {
      await expect(link, path).toHaveCount(1);
      await expect(link, path).toHaveAttribute("href", "https://www.antoniojr.com.br");
      await expect(link, path).toHaveAttribute("target", "_blank");
      await expect(link, path).toHaveAttribute("rel", "noopener");
      await expect(link.locator('img[src="/brand/credito/antonio-junior.svg"]'), path).toHaveCount(1);
      await expect(link.locator('img[src="/brand/credito/verified.svg"]'), path).toHaveCount(1);
      expect(await link.textContent(), path).not.toContain("Site desenvolvido por");
    } else {
      await expect(link, path).toHaveCount(0);
    }

    await expect.poll(() => credit.evaluate((node) => {
      const logo = node.querySelector('img[src="/brand/credito/antonio-junior.svg"]') as HTMLImageElement | null;
      const badge = node.querySelector('img[src="/brand/credito/verified.svg"]') as HTMLImageElement | null;
      return Boolean(
        logo && logo.getAttribute("alt") === "" && logo.complete && logo.naturalWidth > 0 &&
        badge && badge.getAttribute("alt") === "Verificado" && badge.complete && badge.naturalWidth > 0,
      );
    }), { message: `credit SVGs loaded on ${path} at ${width}px` }).toBe(true);

    // Nothing of the page's text comes after it, nothing floats over it, and order is exact.
    expect(await credit.evaluate((node) => {
      const text = node.textContent || "";
      const leadIdx = text.indexOf("Site desenvolvido por");
      const nameIdx = text.indexOf("Antônio Júnior");
      const roleIdx = text.indexOf("Design & Estratégia");
      const ordered = leadIdx >= 0 && nameIdx > leadIdx && roleIdx > nameIdx && !/Product Designer/i.test(text);

      const box = node.getBoundingClientRect();
      const strong = node.querySelector("strong")!;
      const badge = node.querySelector('img[alt="Verificado"]')!;
      const hitInside = (el: Element) => {
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return Boolean(hit && node.contains(hit));
      };
      const later = [...document.querySelectorAll("main :is(p, a, button, h2, li)")].filter((other) => !node.contains(other) && !other.closest("[data-shown]") && other.getClientRects().length && other.getBoundingClientRect().top >= box.bottom);
      return { ordered, free: hitInside(strong) && hitInside(badge), later: later.length, fits: document.documentElement.scrollWidth <= innerWidth };
    }), `${path} at ${width}px`).toEqual({ ordered: true, free: true, later: 0, fits: true });
  }
});

test("bio subdomain serves /bio at root with main-domain links and redirects known routes", async ({ baseURL }) => {
  const target = new URL(baseURL!);
  const requestAsBio = (path: string) => new Promise<{ status: number; location: string | undefined; body: string }>((resolve, reject) => {
    const req = http.request(
      { hostname: target.hostname, port: target.port, path, method: "GET", headers: { host: "bio.priscillacastao.com.br" } },
      (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => { body += chunk; });
        res.on("end", () => resolve({ status: res.statusCode ?? 0, location: res.headers.location, body }));
      },
    );
    req.on("error", reject);
    req.end();
  });

  const root = await requestAsBio("/");
  expect(root.status).toBe(200);
  expect(root.body).toContain("Por onde você quer começar?");
  expect(root.body).toContain('href="https://priscillacastao.com.br/"');
  expect(root.body).toContain('href="https://priscillacastao.com.br/#sobre"');
  expect(root.body).toContain('href="https://priscillacastao.com.br/catalogo"');
  expect(root.body).toContain("data-credit");

  for (const path of ["/links", "/bio"]) {
    const res = await requestAsBio(path);
    expect(res.status, path).toBe(308);
    expect(res.location, path).toBe("/");
  }

  const catalog = await requestAsBio("/catalogo");
  expect(catalog.status).toBe(308);
  expect(catalog.location).toBe("https://priscillacastao.com.br/catalogo");
});
