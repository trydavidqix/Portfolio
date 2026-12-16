import { expect, test } from "@playwright/test";
import { channels } from "../components/data";

for (const [width, height] of [
  [390, 844],
  [1280, 721],
]) {
  test(
    "home fills the whole scroll range with a reversible 50/50 desk cycle at " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      const cover = page.waitForResponse("**/images/capa-youtube.jpg");
      await page.route("**/live-status.json", (route) =>
        route.fulfill({ json: { networks: [], updatedAt: 0 } }),
      );
      await page.goto(width < 500 ? "/" : "/en/");
      expect((await cover).ok()).toBe(true);
      const stage = page.locator("main > .workstation");
      const model = stage.locator("canvas:not(.nitro-frames)");
      await expect(model).toBeVisible({ timeout: 15000 });
      await expect(stage.getByRole("img")).toBeInViewport();
      await expect(stage.locator(".nitro-poster")).toHaveAttribute("src", "/images/desk.webp");
      await expect(
        page.locator(
          "footer,main > :not(.workstation),.steps,.nitro-tools,.desk-intro,.play-btn,.nitro-scroll,.desk-film",
        ),
      ).toHaveCount(0);
      await expect(page.locator("main a, main button:visible")).toHaveCount(0);
      await page.evaluate(() => document.fonts.ready);
      const distance = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      expect(distance).toBe(height * 18);
      const check = async (y: number, pose: number) => {
        await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
        await expect
          .poll(() => stage.evaluate((e) => Number(e.style.getPropertyValue("--travel"))))
          .toBeCloseTo(pose, 3);
        await expect(stage.locator(".nitro-pin")).toBeInViewport({ ratio: 0.99 });
        await expect(model).toHaveCSS("height", height + "px");
        await expect(page.locator(".home-nav")).toBeInViewport({ ratio: 0.99 });
        await expect(page.locator(".home-networks")).toBeInViewport({ ratio: 0.99 });
        return model.screenshot();
      };
      const initial = await check(0, 0);
      const menu = page.locator(".home-nav");
      const networks = page.locator(".home-networks");
      const menuStart = (await menu.boundingBox())!;
      const railStart = (await networks.boundingBox())!;
      expect(railStart.x).toBeGreaterThan(width * 0.8);
      for (const [name, url] of Object.entries(channels))
        await expect(networks.getByRole("link", { name })).toHaveAttribute("href", url);
      const quarter = Math.round(distance * 0.25);
      const halfOpen = await check(quarter, 0.5);
      const menuCloseUp = (await menu.boundingBox())!;
      expect(menuCloseUp.width).toBeLessThan(menuStart.width);
      expect(menuCloseUp.height).toBeLessThan(menuStart.height);
      expect(menuCloseUp.y).toBeLessThan(menuStart.y);
      expect(await networks.boundingBox()).toEqual(railStart);
      const exploded = await check(Math.round(distance * 0.5), 1);
      expect(await menu.boundingBox()).toEqual(menuStart);
      expect(await networks.boundingBox()).toEqual(railStart);
      expect(halfOpen.equals(initial)).toBe(false);
      expect(exploded.equals(halfOpen)).toBe(false);
      expect(exploded.equals(initial)).toBe(false);
      expect((await check(distance - quarter, 0.5)).equals(halfOpen)).toBe(true);
      expect((await check(distance, 0)).equals(initial)).toBe(true);
      expect(await menu.boundingBox()).toEqual(menuStart);
      expect(await networks.boundingBox()).toEqual(railStart);
      expect((await check(Math.floor(distance * 0.5), 1)).equals(exploded)).toBe(true);
      expect((await check(0, 0)).equals(initial)).toBe(true);
      await check(quarter, 0.5);
      await page.locator(".language").click();
      await expect(page.locator("#lang")).toBeInViewport();
      await page.keyboard.press("Escape");
      await expect(page.locator("#lang")).toBeHidden();
    },
  );
}

test("hover changes the desk perspective and the scene starts automatically on return", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en/");
  const model = page.locator(".workstation canvas:not(.nitro-frames)");
  await expect(model).toBeVisible({ timeout: 15000 });
  const first = await model.screenshot();
  await page.mouse.move(1100, 360);
  await expect.poll(async () => !(await model.screenshot()).equals(first)).toBeTruthy();
  await page.goto("/en/setup/");
  await expect(page.locator(".nitro-page")).toHaveClass(/nitro-live/);
  await page.goto("/en/");
  await expect(page.locator(".workstation button")).toHaveCount(0);
  await expect(model).toBeVisible();
});

test("each of the eleven stops gets a distinct close-up and a second disassembled pose", async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 600 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.goto("/");
  const stage = page.locator(".workstation");
  const model = stage.locator("canvas:not(.nitro-frames)");
  await expect(model).toBeVisible({ timeout: 15000 });
  expect(await model.boundingBox()).toMatchObject({ width: 960, height: 600 });
  const images = new Set<string>();
  for (let i = 0; i < 11; i++) {
    for (const phase of [0.32, 0.77]) {
      const fraction = (i + phase) / 11;
      await page.evaluate(
        (f) =>
          scrollTo({
            top: Math.round((f * (document.documentElement.scrollHeight - innerHeight)) / 2),
            behavior: "instant",
          }),
        fraction,
      );
      await expect
        .poll(() => stage.evaluate((e) => Number(e.style.getPropertyValue("--travel"))))
        .toBeCloseTo(fraction, 3);
      const frame = await page.screenshot({ clip: { x: 240, y: 100, width: 480, height: 385 } });
      images.add(frame.toString("base64"));
    }
  }
  expect(images.size).toBe(22);
  await expect(stage.locator(".nitro-space")).toHaveText("");
  expect(errors).toEqual([]);
});

test("mobile fallback changes orientation and restores the current scene", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "WebGL2RenderingContext", { value: undefined }),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const frames = page.locator(".workstation .nitro-frames");
  await expect(frames).toBeVisible();
  // The colored icons on the channel banner should survive the WebP export
  // on the main monitor, even when WebGL is unavailable.
  const bannerVisible = () =>
    frames.evaluate((canvas: HTMLCanvasElement) => {
      const { width, height } = canvas;
      const pixels = canvas
        .getContext("2d")!
        .getImageData(width * 0.3, height * 0.12, width * 0.4, height * 0.32).data;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 2] > pixels[i] + 60) return true;
      }
      return false;
    });
  await expect(frames).toHaveAttribute("width", "432");
  await expect.poll(bannerVisible).toBe(true);
  await page.setViewportSize({ width: 960, height: 540 });
  await expect(frames).toHaveAttribute("width", "960");
  await expect.poll(bannerVisible).toBe(true);
  await expect(page.locator(".workstation")).toHaveClass(/nitro-live/);
  const samples: number[] = [];
  await page.exposeFunction("recordSample", (pose: number) => samples.push(pose));
  await page.locator(".workstation").evaluate((el) => {
    new MutationObserver(() => {
      (window as Window & typeof globalThis & { recordSample: (n: number) => void }).recordSample(
        Number(el.style.getPropertyValue("--travel")),
      );
    }).observe(el, { attributes: true, attributeFilter: ["style"] });
  });
  await page.mouse.wheel(0, 270);
  await expect
    .poll(() => page.locator(".workstation").evaluate((el) => Number(el.style.getPropertyValue("--travel"))))
    .toBeCloseTo(1 / 18, 3);
  expect(samples.some((n) => n > 0 && n < 0.05)).toBe(true);
  expect(samples.every((n) => n <= 0.05556)).toBe(true);
});
