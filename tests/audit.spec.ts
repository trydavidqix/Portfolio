import { expect, test, type Page } from "@playwright/test";
import type axe from "axe-core";
import { href, offers, pages } from "../components/data";

async function checkAccessibility(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  const violations = await page.evaluate(async () => {
    const audit = (window as typeof window & { axe: typeof axe }).axe;
    const { violations } = await audit.run(document);
    return violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)]);
  });
  expect.soft(violations, page.url()).toEqual([]);
}

test("all routes have unique metadata, valid targets and accessible content", async ({ page }) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  await page.addInitScript({ path: require.resolve("axe-core/axe.min.js") });
  for (const lang of ["pt", "en"] as const) {
    for (const slug of pages) {
      const path = href(lang, slug);
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", lang === "en" ? "en" : "pt-BR");
      await expect(page.locator(".language")).toHaveText(lang.toUpperCase());
      await expect(page.locator("#lang a[lang=pt]")).toHaveAttribute("href", href("pt", slug));
      await expect(page.locator("#lang a[lang=en]")).toHaveAttribute("href", href("en", slug));
      const description = (await page.locator("meta[name=description]").getAttribute("content")) ?? "";
      const title = await page.title();
      expect(description, path).toBeTruthy();
      expect(title, path).toBeTruthy();
      expect(titles.has(title), title).toBe(false);
      expect(descriptions.has(description), description).toBe(false);
      titles.add(title);
      descriptions.add(description);
      const issues = await page.evaluate(() => {
        const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
        const duplicateIds = ids.filter((id, i) => ids.indexOf(id) !== i);
        const brokenAnchors = [...document.links]
          .filter((a) => a.getAttribute("href")?.startsWith("#") && !document.getElementById(a.hash.slice(1)))
          .map((a) => a.hash);
        return [...duplicateIds, ...brokenAnchors];
      });
      expect(issues, path).toEqual([]);
      await checkAccessibility(page);
    }
  }
});

test("mobile navigation has one contact link, returns focus and closes across breakpoints", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript({ path: require.resolve("axe-core/axe.min.js") });
  await page.goto("/");
  const menu = page.locator(".menu-button");
  await menu.press("Enter");
  await expect(page.locator("#mobile")).toBeVisible();
  await expect(page.locator('header a[href="/contact/"]:visible')).toHaveCount(1);
  await expect(page.locator("header .socials")).toHaveCount(0);
  await expect(page.locator(".home-networks a")).toHaveCount(7);
  await checkAccessibility(page);
  await page.keyboard.press("Tab");
  await expect(page.locator("#mobile a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("#mobile")).toBeHidden();
  await page.locator(".language").click();
  await expect(page.locator("#lang")).toBeVisible();
  await checkAccessibility(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.getByRole("link", { name: "View Nitro" })).toBeVisible();
  await checkAccessibility(page);
});

test("proposal links, language changes and the contact shortcut keep the requested format", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const lang of ["pt", "en"] as const) {
    await page.goto(href(lang, "partnerships"));
    await expect(page.locator(".offer-grid a")).toHaveCount(offers(lang).length);
    const targets = await page
      .locator(".offer-grid a, .actions .primary")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    for (const [index, format] of [...offers(lang), lang === "pt" ? "Outro" : "Other"].entries()) {
      expect(targets[index]).toBe(href(lang, "contact") + "?type=" + index);
      await page.goto(targets[index]!);
      await expect(page.locator("select")).toHaveValue(format);
    }
  }
  await page.locator("select").selectOption({ label: "Product review" });
  await page.locator(".language").click();
  await page.locator('#lang a[lang="pt"]').click();
  await expect(page.locator("select")).toHaveValue("Review de produto");
  await page.locator("[name=company]").fill("Marca de teste");
  await page.locator(".nav-cta").click();
  await expect(page.locator("#proposal input[name=company]")).toHaveValue("Marca de teste");
  await expect(page.locator("#proposal input[name=company]")).toBeInViewport();
  await page.goto("/contact/?type=900");
  await expect(page.locator("select")).toHaveValue("");
});

test("setup keeps the notebook between the fixed header, title and controls throughout the scroll", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "WebGL2RenderingContext", { value: undefined }),
  );
  for (const lang of ["pt", "en"] as const) {
    await page.goto(href(lang, "setup"));
    const track = page.locator("#nitro");
    await expect(track).toHaveClass(/nitro-live/);
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of [
      [320, 568],
      [667, 320],
      [844, 390],
      [850, 800],
      [931, 1280],
      [1024, 768],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      for (const fraction of [0, 0.2, 0.6, 1]) {
        await track.evaluate(
          (el, p) =>
            scrollTo({
              top: (el.clientHeight - el.firstElementChild!.clientHeight) * p,
              behavior: "instant",
            }),
          fraction,
        );
        await expect
          .poll(() => track.evaluate((el) => Number(el.style.getPropertyValue("--travel"))))
          .toBeCloseTo(fraction, 2);
        const issues = await page.evaluate(() => {
          const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
          const title = box("#setup-title"),
            scene = box(".nitro-space"),
            controls = box(".nitro-tools");
          return [
            box("header").bottom > title.top + 1 && "header",
            title.bottom > scene.top && "heading",
            scene.bottom > controls.top && "controls",
            controls.bottom > innerHeight + 1 && "viewport",
            [...document.querySelectorAll(".notes article, .notes span, .nitro-tools")].some(
              (el) => el.scrollWidth > el.clientWidth + 1,
            ) && "text",
          ].filter(Boolean);
        });
        expect(issues, [lang, width, height, fraction].join(" ")).toEqual([]);
      }
    }
  }
});

test("missing URLs return a real 404 with both routes home", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const response = await page.goto("/pt/unknown-page/");
  expect(response?.status()).toBe(404);
  await expect(page.locator("main a")).toHaveCount(2);
  await expect(page.locator("main a").first()).toHaveAttribute("href", "/");
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL("/");
});
