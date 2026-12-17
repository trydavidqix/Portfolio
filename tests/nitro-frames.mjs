// Bake native WebGL frames for devices without WebGL2. No pointer input or easing.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";

const url = (process.env.PREVIEW_URL || "http://127.0.0.1:4173").replace(/\/$/, "");
const browser = await chromium.launch();
const render = async (name, width, height) => {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  const count = 9,
    total = count * 9 - 1;
  await page.goto(url + "/setup/");
  await page.waitForSelector(".nitro-live canvas:not(.nitro-frames)");
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({
    content: [
      "html,body,#main,.nitro,.nitro-pin {background:transparent!important}",
      ".header,.home-networks,.nitro-tools,.nitro-heading,.nitro-pin:before,.nitro-pin:after {visibility:hidden!important}",
      ".nitro-space {position:absolute!important;inset:0!important;margin:0!important}",
      "#nitro {height:" + (height + 100 * total) + "px!important}",
    ].join("\n"),
  });
  await page.waitForFunction(
    () => document.querySelector("canvas:not(.nitro-frames)")?.height === innerHeight,
  );
  const encode = (frames, file) => {
    execFileSync(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-vcodec",
        "png",
        "-i",
        "pipe:0",
        "-vf",
        "tile=3x3",
        "-frames:v",
        "1",
        "-c:v",
        "libwebp",
        "-quality",
        "84",
        "public/images/" + file + ".webp",
      ],
      { input: Buffer.concat(frames), windowsHide: true },
    );
  };
  for (let n = 0; n < count; n++) {
    const frames = [];
    for (let i = 0; i < 9; i++) {
      const frame = n * 9 + i;
      await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), frame * 100);
      await page.waitForFunction(
        (p) =>
          Math.abs(p - Number(document.getElementById("nitro").style.getPropertyValue("--travel"))) < 0.0001,
        frame / total,
        { timeout: 7500 },
      );
      const png = await page.screenshot({ omitBackground: true });
      frames.push(png);
    }
    encode(frames, name + "-seq-" + n);
    console.log(name, n + 1, "/", count);
  }
  await page.close();
};
try {
  await render("nitro", 720, 720);
} finally {
  await browser.close();
}
