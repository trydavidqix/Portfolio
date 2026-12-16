// Rendered from the same camera path as the WebGL scene. Keep one sheet and its
// two immediate neighbours decoded. A rotated phone switches to the matching take.
export function mountNitroFrames(host: HTMLElement, request: () => void, fail: () => void, prefix = "nitro") {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  canvas.className = "nitro-frames";
  host.append(canvas);
  const pages = new Map<number, HTMLImageElement>();
  const count = prefix === "desk" ? 27 : 9;
  let active = -1,
    last = -1,
    variant = "";
  function load(n: number) {
    if (n < 0 || n >= count || pages.has(n)) return;
    const image = new Image();
    pages.set(n, image);
    image.onload = () => {
      if (pages.get(n) === image) request();
    };
    image.onerror = () => {
      if (pages.get(n) !== image) return;
      if (active === n) fail();
      else pages.delete(n);
    };
    image.src = "/images/" + variant + "-seq-" + n + ".webp";
  }
  return {
    render(progress: number) {
      const size = prefix === "desk" && host.clientWidth < host.clientHeight ? "desk-phone" : prefix;
      if (size !== variant) {
        pages.clear();
        active = last = -1;
        variant = size;
      }
      const frame = Math.round(progress * (count * 9 - 1));
      if (frame === last) return true;
      const sheet = Math.floor(frame / 9);
      if (sheet !== active) {
        active = sheet;
        for (const n of pages.keys()) if (Math.abs(n - sheet) > 1) pages.delete(n);
        load(sheet);
        load(sheet + 1);
        load(sheet - 1);
      }
      const image = pages.get(sheet);
      if (!image?.naturalWidth || !image.complete) return false;
      const w = image.naturalWidth / 3,
        h = image.naturalHeight / 3;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(image, (frame % 3) * w, Math.floor((frame % 9) / 3) * h, w, h, 0, 0, w, h);
      last = frame;
      return true;
    },
    dispose() {
      pages.clear();
      canvas.remove();
    },
  };
}
