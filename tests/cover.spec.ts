import { expect, test, type Locator } from "@playwright/test";

test("the cover cycles through the portraits and setup and links to the selected destination", async ({
  page,
}) => {
  await page.goto("/en/");
  const gallery = page.getByRole("group", { name: "Cover photos" });
  const previous = gallery.getByRole("button", { name: "Previous photo" });
  const next = gallery.getByRole("button", { name: "Next photo" });
  const photos = gallery.locator("img");
  await expect(photos).toHaveCount(1);
  await expect(photos.first()).toHaveAttribute("src", "/images/david-capa.webp");
  await previous.click();
  await expect(photos.last()).toHaveAttribute("src", "/images/david-trilha.webp");
  await next.click();
  await next.press("Enter");
  await expect(gallery.getByRole("link", { name: "View Nitro" })).toHaveAttribute("href", "/en/setup/");
  await gallery.getByRole("link", { name: "Explore my setup" }).click();
  await expect(page).toHaveURL(/\/en\/setup\/$/);
});

test("personal portraits load on the home and about pages in both languages", async ({ page }) => {
  for (const [home, width] of [
    ["/", 390],
    ["/en/", 1440],
  ] as const) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(home);
    const checkPhoto = async (name: string) => {
      const img = page.locator('main img[src="/images/david-' + name + '.webp"]');
      await expect(img).toBeVisible();
      await img.scrollIntoViewIfNeeded();
      await img.evaluate((el: HTMLImageElement) => el.decode());
    };
    await expect(page.locator('main #work, main .clip, main .filters, main a[href="#work"]')).toHaveCount(0);
    await expect(page.locator("main #profile + .frame .collab")).toHaveCount(1);
    await checkPhoto("capa");
    await checkPhoto("treino");
    await checkPhoto("espelho");
    await page.locator("main [role=group]").first().getByRole("button").first().click();
    await checkPhoto("trilha");
    await page.locator('img[src="/images/david-trilha.webp"]').click();
    await expect(page).toHaveURL(home + "about/");
    await checkPhoto("perfil");
  }
});

async function swipe(photo: Locator, direction: "left" | "up") {
  const box = await photo.boundingBox();
  if (!box) throw new Error("Missing cover photo");
  const page = photo.page();
  const client = await page.context().newCDPSession(page);
  for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
    const x = box.x + box.width * (direction === "left" ? 0.85 - 0.7 * fraction : 0.5);
    const y = box.y + box.height * (direction === "up" ? 0.85 - 0.7 * fraction : 0.5);
    await client.send("Input.dispatchTouchEvent", {
      type: fraction === 0 ? "touchStart" : "touchMove",
      touchPoints: [{ x, y }],
    });
  }
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await client.detach();
}

test.describe("touch cover", () => {
  test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });

  test("a vertical swipe on the photos scrolls the page", async ({ page }) => {
    await page.goto("/");
    const gallery = page.getByRole("group", { name: "Galeria de capa" });
    const photo = gallery.locator("img").first();
    await swipe(photo, "up");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50);
    await expect(photo).toHaveAttribute("src", "/images/david-capa.webp");
  });

  test("a swipe changes the photos without opening the links", async ({ page }) => {
    await page.goto("/");
    const gallery = page.getByRole("group", { name: "Galeria de capa" });
    await expect(gallery.getByRole("button", { name: "Foto anterior" })).toBeVisible();
    await swipe(gallery.locator("img").first(), "left");
    await expect(gallery.locator("img").first()).toHaveAttribute("src", "/images/setup.webp");
    await expect(page).toHaveURL("/");
    await gallery.getByRole("button", { name: "Foto anterior" }).tap();
    await gallery.getByRole("link", { name: "Ver bio" }).tap();
    await expect(page).toHaveURL(/\/#profile$/);
    await expect(page.locator("#bio-title")).toBeInViewport();
  });
});
