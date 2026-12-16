import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const preview = "http://127.0.0.1:4173/";
try {
  for (const [width, height, mode] of [
    [390, 844, "celular"],
    [1440, 900, "desktop"],
    [790, 1100, "impressao"],
  ]) {
    const mobile = width < 760;
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: mobile,
      deviceScaleFactor: mobile ? 2 : 1,
      hasTouch: mobile,
    });
    if (mode === "impressao") await page.emulateMedia({ media: "print" });
    await page.goto(preview + (mode === "impressao" ? "media-kit/" : ""), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const path = mode === "impressao" ? "test-results/impressao.png" : "entrega/" + mode + ".png";
    await page.screenshot({ path });
    console.log(path, await page.title());
    await page.close();
  }
} finally {
  await browser.close();
}
