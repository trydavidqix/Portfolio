import { expect, test } from "@playwright/test";
import { broadcasts, channels } from "../components/data";
import { obsEvent, tiktokEvent } from "../scripts/stream-state.mjs";

test("OBS distinguishes connected outputs, parallel layouts, recordings and failed starts", () => {
  const outputs = new Map<string, string>();
  const connect = (name: string, host: string) =>
    obsEvent(outputs, `[rtmp stream: '${name}'] Connection to rtmps://${host}/app successful`);
  obsEvent(outputs, "==== Recording Start ====");
  obsEvent(outputs, "[rtmp stream: 'Instagram Vertical'] Connecting to RTMP URL rtmps://fbcdn.net/");
  obsEvent(outputs, "[rtmp stream: 'Instagram Vertical'] Connection to rtmps://fbcdn.net/ failed: -3");
  expect(outputs.size).toBe(0);
  connect("adv_stream", "ingest.global-contribute.live-video.net");
  connect("Aitum Stream Suite Output Kick", "example.global-contribute.live-video.net");
  connect("Saída YouTube", "a.rtmps.youtube.com");
  connect("YouTube Vertical", "a.rtmps.youtube.com");
  obsEvent(outputs, "Output 'Saída YouTube': stopping");
  expect([...outputs.values()]).toEqual(["Twitch", "Kick", "YouTube"]);
  obsEvent(outputs, "Output 'YouTube Vertical': reconnecting");
  obsEvent(outputs, "[rtmp stream: 'Aitum Stream Suite Output Kick'] User stopped the stream");
  obsEvent(outputs, "==== Streaming Stop ====");
  expect(outputs.size).toBe(0);
  connect("Instagram Vertical", "ingest.fbcdn.net");
  connect("Facebook", "ingest.fbcdn.net");
  expect([...outputs.values()]).toEqual(["Instagram", "Facebook"]);
  obsEvent(outputs, "==== Shutting down ====");
  expect(outputs.size).toBe(0);
});

test("TikTok goes live only on success and clears when the publisher stops", () => {
  const outputs = new Map<string, string>();
  tiktokEvent(outputs, "StartStream");
  expect(outputs.size).toBe(0);
  tiktokEvent(outputs, "[LyraxStreamDirector] OnStartStreamSuccess");
  expect([...outputs.values()]).toEqual(["TikTok"]);
  tiktokEvent(outputs, "[LyraxStreamDirector] NotifyStreamStopped: code: 0");
  expect(outputs.size).toBe(0);
});

test("the rail changes in place, links only to approved channels and resets on stop", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let live: string[] = [];
  await page.route("**/live-status.json", (route) =>
    route.fulfill({ json: { networks: live, updatedAt: Date.now() } }),
  );
  await page.goto("/");
  const rail = page.locator(".home-networks");
  const links = rail.locator("a[data-live]");
  const youtube = rail.locator('[data-network="YouTube"]');
  await expect(rail.locator("a")).toHaveCount(7);
  await expect(links).toHaveCount(0);
  await expect(youtube).toHaveAttribute("href", channels.YouTube);
  const bounds = await rail.boundingBox();
  live = ["Twitch", "YouTube", "Kick", "TikTok", "GitHub", "https://example.org"];
  await expect(links).toHaveCount(4, { timeout: 11000 });
  for (const network of ["YouTube", "TikTok", "Twitch", "Kick"] as const) {
    const link = rail.getByRole("link", { name: network + " · Ao vivo" });
    await expect(link).toHaveAttribute("href", broadcasts[network]!);
    await expect(link).toHaveCSS("color", "rgb(255, 104, 110)");
  }
  await expect(rail.locator('[data-network="GitHub"]')).not.toHaveAttribute("data-live");
  expect(await rail.boundingBox()).toEqual(bounds);
  live = [];
  await expect(links).toHaveCount(0, { timeout: 11000 });
  await expect(youtube).toHaveAttribute("href", channels.YouTube);
  expect(await rail.boundingBox()).toEqual(bounds);
});

test("a stale or unavailable signal cannot leave a permanent badge", async ({ page }) => {
  let attempts = 0;
  await page.route("**/live-status.json", (route) => {
    attempts++;
    return attempts === 1
      ? route.fulfill({ json: { networks: ["Kick"], updatedAt: Date.now() - 23000 } })
      : route.abort();
  });
  await page.goto("/en/about/");
  const link = page.locator('footer [data-network="Kick"]');
  await expect(link).toHaveAccessibleName("Kick · Live now");
  await expect(link).toHaveAccessibleName("Kick", { timeout: 5000 });
  expect(attempts).toBe(1);
});
