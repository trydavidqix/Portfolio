import { chromium } from "@playwright/test";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch();
const desk = process.argv.includes("--desk");
const prefix = desk ? "tour" : "nitro";
const url =
  (process.env.PREVIEW_URL || "http://127.0.0.1:4173").replace(/\/$/, "") + (desk ? "/" : "/setup/");
async function travel(page, progress) {
  await page.evaluate(async (fraction) => {
    const track = document.querySelector(".nitro");
    const rail = track.getBoundingClientRect();
    const length = rail.height - track.firstElementChild.offsetHeight;
    window.scrollBy({ top: rail.top + length * fraction, behavior: "instant" });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }, progress);
}
async function load(viewport, scale = 1) {
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: scale,
    isMobile: viewport.width < 600,
    hasTouch: viewport.width < 600,
    reducedMotion: desk ? "reduce" : "no-preference",
  });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForSelector(".nitro-live");
  await page.evaluate(() => document.fonts.ready);
  return page;
}

try {
  if (desk && process.argv.includes("--poster")) throw new Error("Use node tests/nitro-frames.mjs --desk");
  if (process.argv.includes("--poster")) {
    // Capture the real WebGL model on an alpha background for reduced motion / no WebGL.
    const page = await load({ width: 1320, height: 1040 }, 1.4);
    await page.addStyleTag({
      content:
        "html,body,#main,.nitro,.nitro-pin {background:transparent!important} .nitro-pin:before,.nitro-pin:after,.header,.nitro-heading,.nitro-tools {visibility:hidden!important}",
    });
    for (const [pos, suffix] of [
      [0, "-closed"],
      [1, ""],
    ]) {
      if (pos === 1) {
        await page.addStyleTag({ content: ".nitro-space {width: 780px; margin-inline: auto}" });
      }
      await travel(page, pos);
      await page.waitForTimeout(700);
      const canvas = page.locator(".nitro-space canvas");
      const clip = await canvas.boundingBox();
      const png = await page.screenshot({ clip, omitBackground: true });
      execFileSync(
        "ffmpeg",
        [
          "-loglevel",
          "error",
          "-y",
          "-i",
          "pipe:0",
          "-c:v",
          "libwebp",
          "-quality",
          "90",
          "public/images/nitro" + suffix + ".webp",
        ],
        { input: png, windowsHide: true },
      );
    }
    await page.close();
  } else {
    await mkdir("entrega", { recursive: true });
    const page = desk
      ? await load({ width: 408, height: 864 }, 1.5)
      : await load({ width: 390, height: 844 }, 2);
    const encoder = spawn(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        desk ? "24" : "30",
        "-vcodec",
        "mjpeg",
        "-i",
        "pipe:0",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-preset",
        "fast",
        "-crf",
        "16",
        "-movflags",
        "+faststart",
        "entrega/" + prefix + "-3d.mp4",
      ],
      { stdio: ["pipe", "ignore", "inherit"], windowsHide: true },
    );
    const done = once(encoder, "exit");
    const sweep = async (from, to, frames) => {
      for (let i = 1; i <= frames; i++) {
        const f = (1 - Math.cos((Math.PI * i) / frames)) / 2;
        await travel(page, from + (to - from) * f);
        const frame = await page.screenshot({ type: "jpeg", quality: 94 });
        if (!encoder.stdin.write(frame)) await once(encoder.stdin, "drain");
      }
    };
    if (desk) {
      await page.screenshot({ path: "entrega/tour-celular.png" });
      await sweep(0, 0, 22);
      for (let i = 1; i <= 484; i++) {
        await travel(page, i / 484);
        const frame = await page.screenshot({ type: "jpeg", quality: 94 });
        if (!encoder.stdin.write(frame)) await once(encoder.stdin, "drain");
        if (i === 242) await page.screenshot({ path: "entrega/tour-meio.png" });
        if (i % 22 === 0) console.log("Etapa", i / 22, "/ 22");
      }
      await page.screenshot({ path: "entrega/tour-final.png" });
      await sweep(1, 1, 22);
    } else {
      await sweep(0, 0, 15);
      await sweep(0, 0.28, 56);
      await sweep(0.28, 0.28, 9);
      await sweep(0.28, 1, 118);
      await sweep(1, 1, 30);
      await page.screenshot({ path: "entrega/nitro-celular.png" });
      await sweep(1, 0, 85);
      await sweep(0, 0, 16);
    }
    encoder.stdin.end();
    if ((await done)[0] !== 0) throw new Error("Falha ao gerar a prévia em vídeo");
    await page.close();
    const desktop = await load({ width: 1440, height: 900 });
    await travel(desktop, desk ? 0 : 1);
    await desktop.waitForTimeout(700);
    await desktop.screenshot({ path: "entrega/" + prefix + "-desktop.png" });
    await desktop.close();
  }
} finally {
  await browser.close();
}
