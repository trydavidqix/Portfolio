import { CanvasTexture, SRGBColorSpace } from "three";

type Pen = CanvasRenderingContext2D;

export function paint(width: number, height: number, draw: (ctx: Pen) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  draw(ctx);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function gradient(ctx: Pen, x: number, y: number, shades: string[]) {
  const color = ctx.createLinearGradient(0, 0, x, y);
  shades.forEach((s, i) => color.addColorStop(i / (shades.length - 1), "#" + s));
  return color;
}

function rect(ctx: Pen, x: number, y: number, w: number, h: number, radius: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

// A brushed lid with fine etched stripes and the Nitro chevron.
export function lidFinish() {
  return paint(1440, 960, (ctx) => {
    ctx.fillStyle = gradient(ctx, 1420, 350, ["292929", "222222", "303030", "212121", "161616", "272727"]);
    ctx.fillRect(0, 0, 1440, 960);
    for (let n = 0; n < 960; n++) {
      ctx.fillStyle = n % 3 ? "#00000012" : "#ffffff08";
      ctx.fillRect(0, n, 1440, 1);
    }
    for (let n = 0; n < 16; n++) {
      ctx.strokeStyle = n % 5 ? "#81818166" : "#969696";
      ctx.lineWidth = n % 5 ? 1 : 3;
      ctx.beginPath();
      ctx.moveTo(-20, 415 - n * 18);
      ctx.lineTo(420 - n * 12, -5);
      ctx.moveTo(1010 + n * 16, 965);
      ctx.lineTo(1450, 520 + n * 14);
      ctx.stroke();
    }
    ctx.translate(720, 458);
    ctx.scale(1.35, 1.35);
    ctx.fillStyle = gradient(ctx, 52, 126, ["ebebeb", "767676", "ffffff", "808080"]);
    ctx.fill(
      new Path2D(
        "M-107 -64H-51L50 20 105 -64H71L43 -20 -10 -64H26L45 -46 55 -64H22L-107 -64ZM-104 -53L-52 35 -17 9 44 62H-2L-30 37 -66 66Z M-66 -64H-36L49 4 91 -64H117L57 43Z",
      ),
    );
  });
}

export function desktop() {
  return paint(1280, 800, (ctx) => {
    ctx.fillStyle = gradient(ctx, 1100, 650, ["050505", "1a1a1a", "000000", "151515", "040404"]);
    ctx.fillRect(0, 0, 1280, 800);
    // Flowing aluminium ribbons behind the creator's monogram.
    for (let i = 0; i < 215; i++) {
      const t = i / 215;
      const light = 12 + 225 * Math.pow((Math.cos(t * 20) + 1) / 2, 4) + (i % 3) * 7;
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = "rgb(" + [light, light, light].join(",") + ")";
      ctx.beginPath();
      ctx.moveTo(-5, 490 + 440 * t);
      ctx.bezierCurveTo(340, 1400 - 760 * t, 770, 250 + t * 850, 1290, -180 + t * 470);
      ctx.stroke();
    }
    const shade = ctx.createRadialGradient(640, 380, 50, 640, 400, 660);
    shade.addColorStop(0, "#000000cc");
    shade.addColorStop(1, "#00000000");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 1280, 800);
    ctx.translate(491, 332);
    ctx.transform(3.35, 0, -0.84, 3.35, 0, 0);
    ctx.fillStyle = "#fff";
    ctx.fill(
      new Path2D(
        "M0 0h22c11 0 18 7 18 18S33 36 22 36H0V12h11v15h10c5 0 8-4 8-9s-3-9-8-9H0Z M35 0h12l7 21 7-21h10l7 21 7-21h12L83 36H73l-7-19-7 19H48Z",
      ),
    );
  });
}

// Widths in key units. Keep the four-column number pad and half-height function row.
const rows = [
  "esc:1.28 F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ins del home end ◇ ⏻",
  "~ 1 2 3 4 5 6 7 8 9 0 - = ⌫:2 num / × −",
  "tab:1.5 Q W E R T Y U I O P [ ] \\:1.5 7 8 9 +",
  "caps:1.8 A S D F G H J K L ; ' ↵:2.2 4 5 6 +",
  "shift:2.3 Z X C V B N M , . ? shift:1.7 ↑ 1 2 3 ↵",
  "ctrl:1.2 fn ❖ alt _:5.6 alt ⊞ ctrl:1.2 ← ↓ → 0:2 . ↵",
];

export function keyboard() {
  const caps: { x: number; y: number; w: number; h: number }[] = [];
  const map = paint(1664, 560, (ctx) => {
    ctx.fillStyle = "#080808";
    ctx.fillRect(0, 0, 1664, 560);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    rows.forEach((row, i) => {
      const keys = row.split(" ").map((spec) => spec.split(":"));
      const unit = 1656 / keys.reduce((a, k) => a + Number(k[1] || 1), 0);
      let x = 4;
      const y = i ? 78 + (i - 1) * 96 : 4;
      const h = i ? 86 : 60;
      for (const [label, size] of keys) {
        const w = unit * Number(size || 1);
        caps.push({ x: x + 2, y: y + 1, w: w - 4, h: h + 6 });
        const focus = ["W", "A", "S", "D", "←", "→", "↓", "↑"].includes(label);
        ctx.fillStyle = focus ? "#fff" : "#999";
        ctx.shadowColor = "#fff";
        ctx.shadowBlur = 7;
        rect(ctx, x + 3, y + 3, w - 5, h + 3, 10);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#0e0e0e";
        rect(ctx, x + 5, y + 3, w - 9, h, 9);
        ctx.fillStyle = focus ? "#555" : "#272727";
        rect(ctx, x + 7, y + 4, w - 13, h - 7, 8);
        ctx.fillStyle = "#fff";
        ctx.font = "600 " + (label.length > 1 || !i ? 20 : 29) + "px Arial";
        if (label !== "_") ctx.fillText(label, x + w / 2, y + h * 0.51);
        x += w;
      }
    });
  });
  return { map, caps };
}

export function circuits() {
  return paint(1536, 768, (ctx) => {
    let seed = 43;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    ctx.fillStyle = "#222";
    ctx.fillRect(0, 0, 1536, 768);
    for (let j = 0; j < 104; j++) {
      const x = random() * 1536,
        y = random() * 768;
      const sign = j % 2 ? 1 : -1;
      for (let i = 0; i < 9; i++) {
        const v = y + i * 5;
        ctx.strokeStyle = "#a9a9a978";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, v);
        ctx.lineTo(x + 95, v);
        ctx.lineTo(x + 144, v + 49 * sign);
        ctx.lineTo(x + 220, v + 49 * sign);
        ctx.stroke();
        ctx.fillStyle = "#bcbcbc";
        ctx.fillRect(x, v, 3, 3);
      }
    }
    for (let i = 0; i < 180; i++) {
      const x = Math.floor(random() * 48) * 32,
        y = Math.floor(random() * 24) * 32;
      ctx.fillStyle = "#1c1c1c";
      ctx.fillRect(x, y, 35, 19);
      for (let n = 0; n < 4; n++) {
        ctx.fillStyle = "#c8c8c8";
        ctx.fillRect(x + 2 + n * 8, y + 2, 5, 14);
        ctx.fillStyle = "#585858";
        ctx.fillRect(x + 2 + n * 8, y + 5, 5, 8);
      }
    }
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = "#101010";
      ctx.fillRect(28 + i * 83, 3, 67, 25);
      ctx.fillStyle = "#e7e7e7";
      ctx.fillRect(28 + i * 83, 4, 67, 4);
    }
  });
}

export function pack() {
  return paint(1024, 256, (ctx) => {
    ctx.fillStyle = "#171717";
    ctx.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 4; i++) {
      const x = i * 256;
      ctx.strokeStyle = "#383838";
      ctx.strokeRect(x + 4, 6, 248, 244);
      ctx.fillStyle = "#929292";
      for (let j = 0; j < 12; j++) {
        const w = j % 5 ? 198 : 118;
        ctx.fillRect(x + 28, 83 + j * 10, w, j === 0 ? 5 : 2);
      }
      ctx.fillStyle = "#ccc";
      if (i === 0) {
        ctx.font = "bold italic 42px Arial";
        ctx.fillText("acer", 26, 56);
      } else if (i === 3) {
        for (let b = 0; b < 60; b++) ctx.fillRect(x + 26 + b * 3, 24, b % 3 ? 1 : 2, 33);
      } else {
        ctx.font = "30px Arial";
        ctx.fillText("△   ♲   ◉   ⊕", x + 22, 56);
      }
    }
  });
}
