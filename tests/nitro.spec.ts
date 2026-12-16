import { expect, test } from "@playwright/test";

test("mobile scroll opens, separates and reassembles the notebook without labels", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/setup/");
  const track = page.locator("#nitro");
  const space = track.locator(".nitro-space");
  await expect(space.locator("canvas")).toBeVisible({ timeout: 15000 });
  const progress = () => track.evaluate((el) => Number(el.style.getPropertyValue("--travel")));
  const step = async (position: number) => {
    await track.evaluate((el, p) => {
      const rect = el.getBoundingClientRect();
      scrollBy({
        top: rect.top + p * (rect.height - el.firstElementChild!.clientHeight),
        behavior: "instant",
      });
    }, position);
    await expect.poll(progress).toBeCloseTo(position, 2);
    await expect(track.locator(".nitro-pin")).toBeInViewport({ ratio: 0.98 });
    await expect(space).toHaveText("");
  };
  await expect.poll(progress).toBeCloseTo(0, 2);
  const closed = await space.screenshot();
  await step(0.27);
  const open = await space.screenshot();
  expect(closed.equals(open)).toBeFalsy();
  await step(1);
  const apart = await space.screenshot();
  expect(open.equals(apart)).toBeFalsy();
  await expect(track.getByRole("button", { name: "Remontar" })).toBeVisible();
  await step(0.27);
  await step(0);
  await track.getByRole("button").click();
  await expect.poll(progress).toBeCloseTo(0.27, 2);
  await track.getByRole("link").click();
  await expect(page.locator("#mesa h2")).toBeInViewport();
});

test("home and English setup start on scroll even with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const section = page.locator("#nitro");
  await expect(section).toHaveClass(/nitro-active/);
  await page.evaluate(() => document.fonts.ready);
  await section.evaluate((el) =>
    scrollBy({ top: el.getBoundingClientRect().top + 600, behavior: "instant" }),
  );
  await expect(section.locator(".nitro-pin")).toBeInViewport({ ratio: 0.99 });
  await expect(section.locator("canvas")).toBeVisible({ timeout: 15000 });
  await expect(section.getByRole("link")).toHaveCount(0);
  await expect
    .poll(() => section.evaluate((el) => Number(el.style.getPropertyValue("--travel"))))
    .toBeCloseTo(1200 / (800 * 18), 3);
  await page.goto("/en/setup/");
  await expect(section.locator("canvas")).toBeVisible();
  await expect(section.locator(".nitro-poster")).toBeHidden();
  await expect(section.locator("h1")).toHaveText("My setup.");
  await expect(section.locator(".nitro-enable")).toHaveCount(0);
  expect(await section.evaluate((el) => el.clientHeight)).toBeGreaterThan(800);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(section.locator("canvas")).toBeVisible({ timeout: 15000 });
  await expect(section.locator(".nitro-poster")).toBeHidden();
});

test("old pause settings cannot block scrolling on the home or setup page", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.addInitScript(() => localStorage.setItem("dw-motion", "off"));
  for (const path of ["/", "/setup/"]) {
    await page.goto(path);
    const scene = page.locator("#nitro");
    await expect(scene).toHaveClass(/nitro-live/);
    await expect(scene.locator("canvas")).toBeVisible();
    await expect(page.locator(".motion-switch, .nitro-enable")).toHaveCount(0);
    await page.mouse.wheel(0, 480);
    await expect
      .poll(() => scene.evaluate((el) => Number(el.style.getPropertyValue("--travel"))))
      .toBeGreaterThan(0.01);
    await page.reload();
    await expect(scene).toHaveClass(/nitro-live/);
  }
});

test("regular setup URL responds to the scroll wheel immediately without an opt-in", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/setup/");
  const track = page.locator("#nitro");
  await expect(track).toHaveClass(/nitro-live/);
  await expect(track.locator(".nitro-enable")).toHaveCount(0);
  const closed = await track.locator("canvas").screenshot();
  await page.mouse.wheel(0, 840);
  await expect
    .poll(() => track.evaluate((el) => Number(el.style.getPropertyValue("--travel"))))
    .toBeGreaterThan(0.3);
  expect((await track.locator("canvas").screenshot()).equals(closed)).toBe(false);
  await page.mouse.wheel(0, -840);
  await expect
    .poll(() => track.evaluate((el) => Number(el.style.getPropertyValue("--travel"))))
    .toBeCloseTo(0, 2);
  await page.reload();
  await expect(track).toHaveClass(/nitro-live/);
  expect(await page.evaluate(() => localStorage.getItem("dw-motion"))).toBeNull();
});

for (const path of ["/", "/setup/"]) {
  test(
    "first mobile swipe moves the 3D scene on " + path + " with no button or saved setting",
    async ({ browser }) => {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        reducedMotion: "reduce",
      });
      await page.goto(path);
      const scene = page.locator("#nitro");
      await expect(scene).toHaveClass(/nitro-live/);
      await expect(scene.locator(".nitro-enable")).toHaveCount(0);
      await expect(scene.locator(".nitro-pin")).toBeInViewport({ ratio: 0.99 });
      const session = await page.context().newCDPSession(page);
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: 196, y: 680 }],
      });
      for (let y = 650; y >= 170; y -= 30) {
        await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 196, y }] });
      }
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await expect
        .poll(() => scene.evaluate((el) => Number(el.style.getPropertyValue("--travel"))))
        .toBeGreaterThan(path === "/" ? 0.04 : 0.15);
      await page.close();
    },
  );

  test("without WebGL, scrolling both ways changes the rendered image on " + path, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() =>
      Object.defineProperty(window, "WebGL2RenderingContext", { value: undefined }),
    );
    await page.goto(path);
    const scene = page.locator("#nitro");
    const frames = scene.locator("canvas.nitro-frames");
    await expect(frames).toBeVisible();
    await expect(frames).toHaveCSS("object-fit", path === "/" ? "cover" : "contain");
    const snapshot = () => frames.evaluate((el: HTMLCanvasElement) => el.toDataURL());
    const closed = await snapshot();
    expect(
      await frames.evaluate((el: HTMLCanvasElement) =>
        el
          .getContext("2d")!
          .getImageData(0, 0, 720, 720)
          .data.some((value) => value !== 0),
      ),
    ).toBeTruthy();
    const distance = await scene.evaluate((el) => el.clientHeight - el.firstElementChild!.clientHeight);
    const amount = Math.round(distance * (path === "/" ? 0.5 : 0.74));
    await page.mouse.wheel(0, amount);
    await expect.poll(async () => (await snapshot()) !== closed).toBe(true);
    await expect
      .poll(() => scene.evaluate((el) => Number(el.style.getPropertyValue("--travel"))))
      .toBeGreaterThan(0.7);
    await page.mouse.wheel(0, path === "/" ? distance - amount : -amount);
    await expect.poll(async () => (await snapshot()) === closed).toBe(true);
  });
}
test("losing the graphics context mid-scroll continues at the same pose", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/setup/");
  const scene = page.locator("#nitro");
  await expect(scene).toHaveClass(/nitro-live/);
  await scene.getByRole("button", { name: "Role para desmontar" }).click();
  const progress = () => scene.evaluate((el) => Number(el.style.getPropertyValue("--travel")));
  await expect.poll(progress).toBeCloseTo(0.27, 2);
  await scene.locator("canvas").evaluate((el: HTMLCanvasElement) => {
    const gl = el.getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  });
  await expect(scene.locator("canvas.nitro-frames")).toBeVisible();
  await expect.poll(progress).toBeCloseTo(0.27, 2);
});
