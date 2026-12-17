import { test, expect } from "@playwright/test";
import { dayOffset, isReport } from "../components/channel-data";
import initial from "../public/channel-views.json" with { type: "json" };

test("only complete reports with valid dates and integer totals are accepted", () => {
  expect(isReport(initial)).toBe(true);
  expect(isReport({ ...initial, through: "2026-02-29" })).toBe(false);
  expect(isReport({ ...initial, views: { YouTube: 1, TikTok: 2 } })).toBe(false);
  for (const invalid of [-1, 0.3, "12k", null, Infinity]) {
    expect(isReport({ ...initial, views: { ...initial.views, Instagram: invalid } })).toBe(false);
  }
  expect(dayOffset("2026-01-03", -29)).toBe("2025-12-05");
  expect(dayOffset("2024-03-29", -29)).toBe("2024-02-29");
});

test("media kit refreshes without a reload and keeps verified totals on bad or older reports", async ({
  page,
}) => {
  const through = dayOffset(initial.through, 1);
  const day = new Date(dayOffset(through, 1) + "T10:00:00Z");
  await page.clock.install({ time: day });
  const update = { through, views: { YouTube: 12345, TikTok: 67890, Instagram: 12, Facebook: 0 } };
  const responses = [
    initial,
    update,
    { through, views: { TikTok: 5 } },
    initial,
    { ...update, through: dayOffset(through, 2) },
    null,
    { ...update, views: { ...update.views, TikTok: 4567 } },
  ];
  let attempts = 0;
  await page.route("**/channel-views.json", (route) => {
    const report = responses[attempts++];
    return report ? route.fulfill({ json: report }) : route.fulfill({ status: 503, body: "unavailable" });
  });
  await page.goto("/pt/media-kit/");
  await expect.poll(() => attempts).toBe(1);
  const numbers = page.locator(".stats strong");
  await expect(numbers.first()).toHaveText(initial.views.YouTube.toLocaleString("pt-BR"));
  const oldPeriod = await page.locator(".source").textContent();
  for (let i = 1; i < responses.length; i++) {
    await page.clock.fastForward(61000);
    await expect.poll(() => attempts).toBe(i + 1);
    await expect(numbers).toHaveText(["12.345", i === responses.length - 1 ? "4.567" : "67.890", "0", "12"]);
    await expect(page.locator(".source")).not.toHaveText(oldPeriod!);
    await expect(page.locator(".source")).toContainText("30 dias");
  }
  await expect(page.locator(".stats a")).toHaveCount(4);
});

test("English media kit checks for a newer report on return and skips hidden tabs", async ({ page }) => {
  await page.clock.install({ time: new Date(dayOffset(initial.through, 3) + "T10:00:00Z") });
  let attempts = 0;
  await page.route("**/channel-views.json", (route) => {
    attempts++;
    return route.fulfill({
      json: {
        through: dayOffset(initial.through, 1),
        views: { ...initial.views, YouTube: attempts === 1 ? 10101 : 34567 },
      },
    });
  });
  await page.goto("/media-kit/");
  const youtube = page.locator(".stats strong").first();
  await expect(youtube).toHaveText("10,101");
  await expect(page.locator(".source")).toContainText("30 days");
  const visibility = async (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, "hidden", { value, configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
  await visibility(true);
  await page.clock.fastForward(180000);
  expect(attempts).toBe(1);
  await visibility(false);
  await expect(youtube).toHaveText("34,567");
  expect(attempts).toBe(2);
});

test("public feed omits referrers and the previous reading survives offline reloads", async ({ page }) => {
  const report = { through: dayOffset(initial.through, 1), views: { ...initial.views, YouTube: 78901 } };
  await page.clock.install({ time: new Date(dayOffset(initial.through, 3) + "T10:00:00Z") });
  let attempts = 0;
  await page.route(
    "https://raw.githubusercontent.com/trydavidqix/Portfolio/channel-data/channel-views.json",
    async (route) => {
      expect(route.request().headers().referer).toBeUndefined();
      expect(route.request().headers().authorization).toBeUndefined();
      attempts++;
      if (attempts === 1) return route.fulfill({ json: report });
      return route.abort();
    },
  );
  await page.goto("/pt/media-kit/");
  const youtube = page.locator(".stats strong").first();
  await expect(youtube).toHaveText("78.901");
  await page.reload();
  await expect.poll(() => attempts).toBe(2);
  await expect(youtube).toHaveText("78.901");
});
