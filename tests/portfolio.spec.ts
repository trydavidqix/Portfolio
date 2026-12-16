import { expect, test } from "@playwright/test";
import { pages, href } from "../components/data";

test("Live Center is unavailable in both languages", async ({ request }) => {
  for (const path of ["/live/", "/en/live/"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
  }
});

test("all pages fit narrow screens with working internal links", async ({ page, baseURL }) => {
  const failures: string[] = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) failures.push(response.url());
  });
  const paths = ["pt", "en"].flatMap((lang) => pages.map((slug) => href(lang as "pt" | "en", slug)));
  await page.setViewportSize({ width: 320, height: 680 });
  for (const path of paths) {
    const res = await page.goto(path);
    expect(res?.ok(), path).toBeTruthy();
    await expect(
      page.locator(
        'a:not([hreflang]):is([href$="/ai/"], [href$="/tech/"], [href$="/gaming/"], [href$="/vlogs/"])',
      ),
    ).toHaveCount(0);
    await expect(page.locator('a[href="/live/"], a[href="/en/live/"]')).toHaveCount(0);
    await expect(page.locator("footer .fine button, .motion-switch, .nitro-enable")).toHaveCount(0);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await page.evaluate(() => document.fonts.ready);
    const problems = await page.evaluate(() => {
      const broken = [
        ...document.querySelectorAll("main h1:not(.sr-only),main h2,main h3,main label,.menu-button"),
      ]
        .filter(
          (el) => el.getBoundingClientRect().right > innerWidth + 1 || el.scrollWidth - el.clientWidth > 3,
        )
        .map((el) => el.textContent);
      const links = Array.from(document.links).map((el) => el.href);
      return { overflow: document.documentElement.scrollWidth > innerWidth, broken, links };
    });
    if (problems.overflow || problems.broken.length)
      failures.push(path + ": " + JSON.stringify(problems.broken));
    for (const url of problems.links) {
      if (url.startsWith(baseURL!) && !paths.includes(new URL(url).pathname)) failures.push(url);
    }
  }
  expect(failures).toEqual([]);
});

test("mobile About page has no category cards", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".menu-button").click();
  await expect(page.locator("#mobile")).toBeVisible();
  await page.locator("#mobile a[href='/about/']").click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.locator("main h1")).toHaveText("David William.");
  await expect(page.locator("#universo, main .worlds, main .world")).toHaveCount(0);
});

test("direct gaming URL, language and video links", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/gaming/");
  await expect(page.locator("h1")).toHaveText("Gaming Arena.");
  await page.locator(".language").click();
  await page.locator("#lang a[lang=en]").click();
  await expect(page).toHaveURL(/\/en\/gaming\/?$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await expect(page.locator(".clip")).toHaveCount(3);
  await expect(page.locator(".clip").first()).toHaveAttribute("href", /instagram/);
  await expect(page.locator(".clip").first()).toContainText("One night in Vice City");
  await page.locator(".header .brand").click();
  await expect(page).toHaveURL(/\/en\/?$/);
  await expect(page.locator("main > .workstation")).toHaveCount(1);
});

for (const [path, width] of [
  ["/projects/", 390],
  ["/en/projects/", 1366],
] as const) {
  test("GitHub portfolio links and project icons on " + path, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(path);
    await expect(page.locator("main h2")).toHaveText(["DailyVlog", "TurboCut"]);
    await expect(page.locator("main .emblem, main .gallery, main .clip")).toHaveCount(0);
    const profile = "https://github.com/trydavidqix";
    await expect(page.getByRole("link", { name: /@trydavidqix/ })).toHaveAttribute("href", profile);
    await expect(page.locator("footer").getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      profile,
    );
    for (const name of ["DailyVlog", "TurboCut"]) {
      const card = page
        .getByRole("article")
        .filter({ has: page.getByRole("heading", { name, exact: true }) });
      const link = card.getByRole("link", { name: /GitHub/ });
      await expect(link).toHaveAttribute("href", profile + "/" + name);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
      await expect
        .poll(() => card.locator("img").evaluate((icon: HTMLImageElement) => icon.naturalWidth))
        .toBeGreaterThan(0);
      expect(
        await card.locator("img").evaluate((icon) => {
          const box = icon.getBoundingClientRect();
          const frame = icon.parentElement!.getBoundingClientRect();
          return box.top >= frame.top && box.bottom <= frame.bottom;
        }),
      ).toBe(true);
      await link.scrollIntoViewIfNeeded();
      await link.click({ trial: true });
    }
  });
}

test("brief can be prepared, copied, reviewed and edited locally", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 375, height: 760 });
  await page.goto("/partnerships/");
  await page.locator(".offer-grid a").nth(2).click();
  await expect(page.locator("select")).toHaveValue("Unboxing");
  await page.locator("[name=company]").fill("Studio exemplo");
  await page.locator("[name=email]").fill("teste@example.com");
  await page.locator("[name=budget]").fill("500 €");
  await page.locator("[name=message]").fill("Teste local de proposta");
  await page.locator("form button").click();
  await expect(page.locator(".review pre")).toContainText("Studio exemplo");
  await page.getByText("Copiar proposta").click();
  await expect(page.getByText("Copiado")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Unboxing");
  await page.getByText("Editar proposta").click();
  await expect(page.locator("[name=budget]")).toHaveValue("500 €");
  await expect(page.locator("select")).toHaveValue("Unboxing");
});

test("desktop hero, menus, automatic 3D and footer", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "no-preference",
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const track = page.locator("main > .workstation:first-child");
  await expect(track.locator("h1")).toHaveText("David William.");
  await expect(track.locator(".nitro-space canvas:not(.nitro-frames)")).toBeVisible({ timeout: 15000 });
  await expect(track.locator("button")).toHaveCount(0);
  await expect(track.locator(".nitro-space")).toHaveText("");
  await page.locator("[aria-controls=lang]").click();
  await expect(page.locator("#lang")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#lang")).toBeHidden();

  await page.locator(".desktop-nav a[href='/projects/']").click();
  await expect(page).toHaveURL(/\/projects\/?$/);
  await expect(page.locator("main article p")).toHaveText([
    "Grave em horizontal e vertical simultaneamente no iPhone. Uma única gravação, dois formatos sincronizados para YouTube, TikTok, Reels e Shorts.",
    "Transforme lives e gravações em vídeos verticais prontos para as redes sociais, com cortes automáticos, títulos e legendas animadas.",
  ]);
  await expect(page.locator("footer .fine button")).toHaveCount(0);
  await page.locator('footer .fine a[href="#top"]').click();
  await expect(page.locator("main h1")).toBeInViewport();
  await page.close();
});

test("mobile menu is accessible at both ends of the home animation", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "no-preference",
  });
  await page.goto("/");
  await expect(page.locator(".nitro-live")).toBeVisible();
  await page.locator(".menu-button").tap();
  await expect(page.locator("#mobile")).toBeVisible();
  await page.locator(".menu-button").tap();
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await expect(page.locator(".header")).toBeInViewport();
  await page.locator(".menu-button").tap();
  await page.locator("#mobile a[href='/setup/']").tap();
  await expect(page).toHaveURL(/\/setup\/?$/);
  await page.close();
});

test("media kit has a clean print layout", async ({ page }) => {
  await page.goto("/media-kit/");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("header")).toBeHidden();
  await expect(page.locator(".stats strong")).toHaveCount(4);
  await expect(page.locator(".handle")).toBeVisible();
});
