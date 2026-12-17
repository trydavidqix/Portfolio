import { expect, test } from "@playwright/test";
import { pages, href, contactFormId } from "../components/data";

test("Removed pages are unavailable in both languages", async ({ request }) => {
  for (const path of ["live", "desk", "tools", "setup", "ai", "tech", "gaming", "vlogs"]) {
    for (const prefix of ["/", "/pt/", "/en/"]) {
      const url = prefix + path + "/";
      expect((await request.get(url, { maxRedirects: 0 })).status(), url).toBe(404);
    }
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
        'a:is([href$="/setup/"],[href$="/ai/"],[href$="/tech/"],[href$="/gaming/"],[href$="/vlogs/"],[href$="/live/"],[href$="/desk/"],[href$="/tools/"])',
      ),
    ).toHaveCount(0);
    await expect(page.getByText(/Salvar em PDF|Save as PDF|DW AI Hub|Setup 3D|3D setup/i)).toHaveCount(0);
    await expect(page.locator("footer .fine button, .motion-switch, .nitro-enable")).toHaveCount(0);
    await expect(page.getByText(/@davidwilliamdot/i)).toHaveCount(0);
    await expect(page.getByText("DW", { exact: true })).toHaveCount(0);
    await expect(page.locator("main h1")).toHaveCount(1);
    expect(await page.content(), path).not.toMatch(/mailto:|@gmail\.com/i);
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

test("the signature fits the cover and both profile headings", async ({ page }) => {
  for (const [width, height] of [
    [320, 568],
    [960, 520],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    for (const path of ["/", "/about/", "/media-kit/", "/pt/", "/pt/about/", "/pt/media-kit/"]) {
      await page.goto(path);
      const name = page.locator("main .signature");
      await expect(name).toHaveText("David William");
      await expect(name).toHaveCSS("text-transform", "none");
      await expect(name).toHaveCSS("font-family", /Autography/);
      await page.evaluate(() => document.fonts.ready);
      expect(await name.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      if (
        process.env.PREVIEW_URL ||
        (await page.locator("head style").filter({ hasText: "Autography" }).count())
      ) {
        const loaded = await page.evaluate(() =>
          Array.from(document.fonts).some((f) => f.family === "Autography" && f.status === "loaded"),
        );
        expect(loaded, path).toBe(true);
      }
      if (path === "/" || path === "/pt/") {
        const identity = await name.locator("..").boundingBox();
        const title = await page.locator("#cover-title").boundingBox();
        expect(identity!.y + identity!.height).toBeLessThan(title!.y);
      }
    }
  }
});

test("mobile About page has no category cards", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".menu-button").click();
  await expect(page.locator("#mobile")).toBeVisible();
  await page.locator("#mobile a[href='/about/']").click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.locator("main h1")).toHaveText("David William");
  await expect(page.locator("#universo, main .worlds, main .world")).toHaveCount(0);
});

test("the selector becomes interactive when its handlers are ready", async ({ page }) => {
  let resume!: () => void;
  const scripts = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await scripts;
    await route.continue();
  });
  const load = page.goto("/pt/", { waitUntil: "load" });
  const button = page.locator(".language");
  try {
    await expect(button).toBeDisabled();
  } finally {
    resume();
  }
  await load;
  await button.click();
  await expect(page.locator("#lang a[lang=en]")).toBeVisible();
});

test("English is the default and the language selector preserves the active page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const slug of pages) {
    await page.goto(href("en", slug));
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await page.locator(".language").click();
    await page.locator("#lang a[lang=pt]").click();
    await expect(page).toHaveURL(href("pt", slug));
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await page.locator(".language").click();
    await page.locator("#lang a[lang=en]").click();
    await expect(page).toHaveURL(href("en", slug));
  }
});

for (const [path, width] of [
  ["/projects/", 390],
  ["/pt/projects/", 1366],
] as const) {
  test("GitHub portfolio links and project icons on " + path, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(path);
    const projects = ["DailyVlog", "TurboCut", "TeacherEN", "TeacherFR"];
    await expect(page.locator("main h2")).toHaveText(projects);
    await expect(page.locator("main .emblem, main .gallery, main .clip")).toHaveCount(0);
    const profile = "https://github.com/trydavidqix";
    await expect(page.getByRole("link", { name: /@trydavidqix/ })).toHaveAttribute("href", profile);
    await expect(page.locator("footer").getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      profile,
    );
    for (const name of projects) {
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

test("all social icons link to the creator’s profiles", async ({ page }) => {
  const links = {
    Instagram: "https://www.instagram.com/davidwilliamdot/",
    YouTube: "https://www.youtube.com/@Davidwilliamdot",
    TikTok: "https://www.tiktok.com/@davidwilliamdot",
    Twitch: "https://www.twitch.tv/davidwilliamdot",
    Kick: "https://kick.com/davidwilliamdot",
    Facebook: "https://www.facebook.com/davidwilliamdot",
    GitHub: "https://github.com/trydavidqix",
  };
  await page.route("**/live-status.json", (route) =>
    route.fulfill({ json: { networks: [], updatedAt: Date.now() } }),
  );
  for (const prefix of ["/", "/pt/"]) {
    await page.goto(prefix);
    for (const [network, url] of Object.entries(links)) {
      const selector = 'a[data-network="' + network + '"]';
      await expect(page.locator(selector)).toHaveCount(2);
      for (const section of [".home-networks", "footer"]) {
        await expect(page.locator(section).locator(selector)).toHaveAttribute("href", url);
      }
    }
    for (const slug of ["contact/", "media-kit/"]) {
      await page.goto(prefix + slug);
      const contact = page.locator(".contact-links");
      await expect(contact).toHaveText("");
      await expect(contact.locator("a svg")).toHaveCount(2);
      for (const network of ["Instagram", "TikTok"] as const) {
        const icon = contact.getByRole("link", { name: network, exact: true });
        await expect(icon).toHaveAttribute("href", links[network]);
        await expect(icon).toHaveAttribute("target", "_blank");
      }
    }
    expect(
      await page.locator(".stats a").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href"))),
    ).toEqual([links.YouTube, links.TikTok, links.Facebook, links.Instagram]);
  }
});

const queued = process.env.CONTACT_QUEUE === "1" ||
  process.env.PREVIEW_URL?.startsWith("https://davidwilliamdot.vercel.app");
const contactEndpoints = /^(https:\/\/formsubmit\.co\/.*|https?:\/\/[^/]+\/api\/proposals\/)$/;
const receipt = queued
  ? { status: 202, json: { queued: true } }
  : { status: 200, json: { success: "true", message: "Thanks!" } };

test("proposal is accepted only once in both languages", async ({ page }) => {
  await page.clock.install();
  for (const [prefix, width] of [
    ["/", 320],
    ["/pt/", 1366],
  ] as const) {
    await page.setViewportSize({ width, height: 800 });
    const submissions: Record<string, string>[] = [];
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(contactEndpoints, async (route) => {
      const req = route.request();
      expect(req.url()).toBe(queued
        ? new URL("/api/proposals/", page.url()).href
        : "https://formsubmit.co/ajax/" + contactFormId);
      expect(req.method()).toBe("POST");
      submissions.push(req.postDataJSON());
      await pending;
      await route.fulfill({
        ...receipt,
        headers: { "Access-Control-Allow-Origin": "*" },
      });
    });
    await page.goto(prefix + "contact/?type=2");
    const form = page.locator("form");
    expect(contactFormId).toMatch(/^[a-f0-9]{32}$/);
    await expect(form).toHaveAttribute("action", "https://formsubmit.co/" + contactFormId);
    await expect(form.locator("select")).toHaveValue("Unboxing");
    await expect(form.locator('a[href^="mailto:"]')).toHaveCount(0);
    await form.locator("[name=company]").fill("Café & Sol + TV");
    await form.locator("[name=email]").fill("name+test@example.com");
    const proposal = "Revisão 50% #1 & prazo?\nUTC+1 🎥 &cc=other@example.com";
    await form.locator("[name=message]").fill(proposal);
    await form.locator("button").click();
    await expect(form.locator("button")).toBeDisabled();
    await expect.poll(() => submissions.length).toBe(1);
    await page.clock.fastForward(8500);
    await expect(form.locator('[role="status"]')).toBeVisible();
    await expect(form.locator("button")).toBeDisabled();
    release();
    await expect(page.locator(".receipt")).toBeVisible();
    expect(submissions).toHaveLength(1);
    const data = submissions[0];
    if (queued) {
      expect(data.company).toBe("Café & Sol + TV");
      expect(data.type).toBe("Unboxing");
      expect(data).not.toHaveProperty("_subject");
    } else {
      expect(data._subject).toContain("Unboxing • Café & Sol + TV");
    }
    expect(data.message).toBe(proposal);
    expect(data.email).toBe("name+test@example.com");
    expect(data).not.toHaveProperty("_cc");
    expect(data).not.toHaveProperty("Orçamento");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.locator(".receipt button").click();
    await expect(form.locator("[name=company]")).toHaveValue("");
    await page.unroute(contactEndpoints);
  }
});

test("rejected, unconfirmed and offline proposals keep all fields for retry", async ({ page }) => {
  const attempts: Record<string, string>[] = [];
  await page.route(contactEndpoints, async (route) => {
    attempts.push(route.request().postDataJSON());
    if (attempts.length === 1) return route.abort();
    const headers = { "Access-Control-Allow-Origin": "*" };
    if (attempts.length === 2) return route.fulfill({ status: 503, headers, json: { success: true } });
    if (attempts.length === 3) return route.fulfill({ headers, json: { success: "false" } });
    if (attempts.length === 4)
      return route.fulfill({ headers, json: { success: "true", message: "Activate your form" } });
    await route.fulfill({ headers, ...receipt });
  });
  await page.goto("/pt/partnerships/");
  await page.locator(".offer-grid a").nth(2).click();
  await expect(page.locator("select")).toHaveValue("Unboxing");
  await page.locator("[name=company]").fill("Studio exemplo");
  await page.locator("[name=email]").fill("teste@example.com");
  await page.locator("[name=budget]").fill("500 €");
  await page.locator("[name=message]").fill("  ");
  const send = page.getByRole("button", { name: "Enviar proposta", exact: true });
  await send.click();
  expect(attempts).toHaveLength(0);
  await page.locator("[name=message]").fill("Teste local de proposta");
  for (let n = 1; n <= 4; n++) {
    await send.click();
    await expect.poll(() => attempts.length).toBe(n);
    await expect(page.getByRole("alert").filter({ hasText: "confirmar o envio" })).toBeVisible();
    await expect(page.locator(".receipt")).toHaveCount(0);
    await expect(page.locator("[name=budget]")).toHaveValue("500 €");
    await expect(page.locator("[name=message]")).toHaveValue("Teste local de proposta");
    await expect(send).toBeEnabled();
  }
  await send.click();
  await expect(page.locator(".receipt h2")).toContainText(queued ? "Proposta recebida" : "Proposta enviada");
  expect(attempts).toHaveLength(5);
  expect(attempts[4][queued ? "budget" : "Orçamento"]).toBe("500 €");
});

test("desktop hero, menus, projects and footer", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "no-preference",
  });
  await page.goto("/pt/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("main h1")).toHaveText("UGC Creator Portfólio");
  await page.locator("[aria-controls=lang]").click();
  await expect(page.locator("#lang")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#lang")).toBeHidden();

  await page.locator(".desktop-nav a[href='/pt/projects/']").click();
  await expect(page).toHaveURL(/\/projects\/?$/);
  await expect(page.locator("main article p")).toHaveText([
    "Grave em horizontal e vertical simultaneamente no iPhone. Uma única gravação, dois formatos sincronizados para YouTube, TikTok, Reels e Shorts.",
    "Transforme lives e gravações em vídeos verticais prontos para as redes sociais, com cortes automáticos, títulos e legendas animadas.",
    /inglês americano por voz ou texto/,
    /francês da Suíça/,
  ]);
  await expect(page.locator("footer .fine button")).toHaveCount(0);
  await page.locator('footer .fine a[href="#top"]').click();
  await expect(page.locator("main h1")).toBeInViewport();
  await page.close();
});

test("mobile menu is accessible at both ends of the projects page", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "no-preference",
  });
  await page.goto("/projects/");
  await expect(page.getByRole("heading", { name: "TeacherFR" })).toBeVisible();
  await page.locator(".menu-button").tap();
  await expect(page.locator("#mobile")).toBeVisible();
  await page.locator(".menu-button").tap();
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await expect(page.locator(".header")).toBeInViewport();
  await page.locator(".menu-button").tap();
  await page.locator("#mobile a[href='/media-kit/']").tap();
  await expect(page).toHaveURL(/\/media-kit\/?$/);
  await page.close();
});

test("media kit has a clean print layout", async ({ page }) => {
  await page.goto("/media-kit/");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("header")).toBeHidden();
  await expect(page.locator(".stats strong")).toHaveCount(4);
  await expect(page.locator(".contact-links")).toBeVisible();
});
