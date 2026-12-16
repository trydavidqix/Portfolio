import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch();
const viewport = { width: 1280, height: 800 };
const url = process.env.PREVIEW_URL || "http://127.0.0.1:4173/";
const dir = "test-results/movie";
await mkdir("entrega", { recursive: true });
try {
  const page = await browser.newPage({
    viewport,
    recordVideo: { dir, size: viewport },
    reducedMotion: "no-preference",
  });
  const video = page.video();
  await page.goto(url, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector(".nitro-live");
  // Record live UI, with a pointer marker so the hover targets are clear in the recording.
  await page.evaluate(() => {
    const cursor = document.createElement("div");
    cursor.style.cssText =
      "position:fixed;left:0;top:0;width:17px;height:17px;z-index:500;pointer-events:none;border-radius:50%;border:1px solid #fff;box-shadow:0 1px 5px #0009;background:radial-gradient(circle,#fff 22%,#ffffff26 26%);transform:translate(-50px,-50px)";
    document.body.appendChild(cursor);
    addEventListener(
      "pointermove",
      (e) => (cursor.style.transform = "translate(" + (e.clientX - 8) + "px," + (e.clientY - 8) + "px)"),
    );
  });
  let x = 1090,
    y = 794;
  const glide = async (endX, endY, ms) => {
    const start = Date.now();
    let t = 0;
    while (t < 1) {
      t = Math.min(1, (Date.now() - start) / ms);
      const f = (1 - Math.cos(t * Math.PI)) * 0.5;
      await page.mouse.move(x + (endX - x) * f, y + (endY - y) * f);
      await page.waitForTimeout(15);
    }
    x = endX;
    y = endY;
  };
  const scroll = (selector, offset, ms) =>
    page.evaluate(
      async ({ selector, offset, ms }) => {
        const begin = window.scrollY;
        const by = selector
          ? document.querySelector(selector).getBoundingClientRect().top - offset
          : document.documentElement.scrollHeight - window.innerHeight - begin;
        const start = performance.now();
        await new Promise((resolve) => {
          function draw(now) {
            const f = Math.max(0, Math.min((now - start) / ms, 1));
            window.scrollTo({ top: begin + by * (1 - Math.cos(Math.PI * f)) * 0.5, behavior: "instant" });
            if (f < 1) requestAnimationFrame(draw);
            else resolve();
          }
          requestAnimationFrame(draw);
        });
      },
      { selector, offset, ms },
    );
  await page.waitForTimeout(1250);
  await glide(875, 623, 740);
  await page.waitForTimeout(450);
  await glide(450, 657, 1100);
  await page.waitForTimeout(510);
  await glide(84, 688, 620);
  const distance = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  await scroll("#nitro", -distance / 2, 10000);
  await page.waitForTimeout(650);
  await scroll(null, 0, 10000);
  await page.waitForTimeout(1200);
  await page.close();
  const file = await video.path();
  execFileSync(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-y",
      "-ss",
      "0.40",
      "-i",
      file,
      "-c:v",
      "libx264",
      "-preset",
      "fast",
      "-crf",
      "17",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "entrega/scroll-3d.mp4",
    ],
    { windowsHide: true },
  );
} finally {
  await browser.close();
}
