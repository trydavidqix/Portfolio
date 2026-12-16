import {
  BoxGeometry,
  Quaternion,
  RepeatWrapping,
  BufferAttribute,
  BufferGeometry,
  type CanvasTexture,
  type Texture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  MathUtils,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { circuits, paint } from "./nitroSurfaces";

import { fabric } from "./deskStudio";
type XYZ = [number, number, number];
const { smoothstep } = MathUtils;
const half = Math.PI / 2;

// Stylised displays, drawn locally. No screenshots of private windows or tabs.
export function editor() {
  return paint(1440, 900, (c) => {
    c.fillStyle = "#101010";
    c.fillRect(0, 0, 1440, 900);
    c.fillStyle = "#1c1c1c";
    c.fillRect(0, 0, 278, 900);
    c.fillRect(0, 0, 1440, 48);
    c.fillStyle = "#343434";
    c.fillRect(0, 866, 1440, 34);
    c.font = "18px monospace";
    c.fillStyle = "#ddd";
    c.fillText("  DW  /  Studio", 21, 31);
    c.fillText("intro.tsx            scene.ts           studio.css", 320, 31);
    c.fillText(
      "⑂ main    ✓   0    ⊗   0                                             UTF-8          TypeScript React",
      22,
      889,
    );
    const files = [
      "EXPLORER",
      "",
      "⌄  portfolio",
      "    ⌄  assets",
      "        ◇  logo.svg",
      "        ◇  cover.webp",
      "    ⌄  components",
      "        ◇  intro.tsx",
      "        ◇  scene.ts",
      "        ◇  studio.css",
      "    ⌄  pages",
      "        ◇  index.tsx",
      "        ◇  about.tsx",
      "    ›  public",
      "    ›  tests",
      "    ◇  README.md",
    ];
    for (let i = 0; i < files.length; i++) {
      if (i === 7) {
        c.fillStyle = "#353535";
        c.fillRect(0, 66 + i * 29, 278, 30);
      }
      c.fillStyle = i === 7 ? "white" : "#aaa";
      c.fillText(files[i], 22, 86 + i * 29);
    }
    const lines = [
      'import { PerspectiveCamera, Scene } from "three";',
      'import { Logo } from "./brand";',
      "",
      'const creator = "David William";',
      "",
      "export function intro(canvas, width, height) {",
      "  const scene = new Scene();",
      "  const camera = new PerspectiveCamera(35, width / height);",
      "  const mark = new Logo(creator);",
      "  const position = { x: 0, y: 1.2, z: 4 };",
      "",
      "  camera.position.copy(position);",
      "  camera.lookAt(mark.position);",
      "  scene.add(mark);",
      "",
      "  function draw(progress) {",
      "    mark.rotation.y = Math.PI * progress;",
      "    const distance = 4 - 2 * progress;",
      "    camera.position.z = distance;",
      "    canvas.render(scene, camera);",
      "  }",
      "",
      "  draw(0);",
      "  return draw;",
      "}",
      "",
    ];
    c.font = "22px monospace";
    lines.forEach((line, i) => {
      c.fillStyle = "#666";
      c.fillText(String(i + 1).padStart(2), 302, 87 + 30 * i);
      let x = 365;
      for (const token of line.split(/(\b\w+\b)/)) {
        c.fillStyle = /^(import|function|const|export|return)$/.test(token)
          ? "#fff"
          : /^\w/.test(token)
            ? "#bdbdbd"
            : "#898989";
        c.fillText(token, x, 87 + 30 * i);
        x += c.measureText(token).width;
      }
      c.fillStyle = "#696969";
      c.fillRect(1314, 73 + i * 5, line.length * 1.35, 2);
    });
    c.fillStyle = "white";
    c.fillRect(365, 824, 2, 27);
  });
}

function timeline() {
  return paint(900, 540, (c) => {
    c.fillStyle = "#171717";
    c.fillRect(0, 0, 900, 540);
    c.fillStyle = "#333";
    c.fillRect(0, 0, 900, 28);
    // A small mountain landscape above the video tracks.
    const sky = c.createLinearGradient(0, 20, 0, 300);
    sky.addColorStop(0, "#262626");
    sky.addColorStop(0.9, "#d4d4d4");
    c.fillStyle = sky;
    c.fillRect(204, 40, 492, 277);
    c.fillStyle = "white";
    c.beginPath();
    c.arc(505, 159, 61, 0, 7);
    c.fill();
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.moveTo(204, 317);
      for (let x = 0; x <= 492; x++) {
        c.lineTo(
          x + 204,
          169 +
            i * 30 +
            25 * Math.sin(x * 0.021 + i * 1.8) +
            11 * Math.cos(0.052 * x - i) +
            2 * Math.cos(0.2 * x),
        );
      }
      c.lineTo(696, 317);
      c.closePath();
      c.fillStyle = ["#858585", "#686868", "#434343", "#272727", "#0a0a0a"][i];
      c.fill();
    }
    for (let i = 0; i < 12; i++) {
      c.fillStyle = i % 4 ? "#515151" : "#aaa";
      c.fillRect(728, 55 + i * 21, 60 + ((i * 32) % 80), 5);
      c.fillStyle = i % 3 ? "#393939" : "#888";
      c.fillRect(18, 55 + i * 21, 142, 8);
    }
    for (let i = 0; i < 4; i++) {
      let x = 12;
      for (let j = 0; j < 8; j++) {
        const w = 48 + (((i + 12) * (j + 3) * 47) % 116);
        c.fillStyle = ["#858585", "#545454", "#333", "#bbb"][(j + i) % 4];
        c.fillRect(x, 360 + i * 39, w, 33);
        x += 4 + w;
      }
    }
    c.fillStyle = "white";
    c.fillRect(402, 330, 3, 200);
  });
}

// Build the assembly in centimetres. A rigid unit has one merged mesh, regardless
// of how many keys, slots or fittings it contains. Each track stores its rest pose.
export function makeDesk(banner: Texture) {
  const root = new Group();
  const batches = new Map<Group, BufferGeometry[]>();
  const tracks: { owner: Group; move: (t: number, wide: number) => void }[] = [];
  const times = new Map<Group, number>();
  const lifted = new Map<Group, number>();
  function unit(g: Group): Group {
    return g.parent === root ? g : unit(g.parent as Group);
  }
  const surface = new MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.39,
    roughness: 0.51,
    envMapIntensity: 0.53,
    side: DoubleSide,
  });
  const matte = new MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.11,
    roughness: 0.84,
    envMapIntensity: 0.35,
  });
  const light = new MeshBasicMaterial({ color: 0xffffff });
  const soft = paint(192, 192, (c) => {
    const g = c.createRadialGradient(96, 96, 0, 96, 96, 96);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.45, "#ffffffad");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 192, 192);
  });

  function part(parent: Group, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = new Group();
    g.position.set(x, y, z);
    g.rotation.set(rx, ry, rz, "YXZ");
    parent.add(g);
    return g;
  }
  function lift(g: Group, start: number, stop: number, delta: XYZ, turn: XYZ = [0, 0, 0]) {
    const p = g.position.clone(),
      r = g.rotation.clone();
    tracks.push({
      owner: unit(g),
      move: (t, wide) => {
        const u = smoothstep(t, start, stop);
        g.position.set(p.x + u * delta[0] * (0.89 + 0.15 * wide), p.y + u * delta[1], p.z + u * delta[2]);
        g.rotation.set(r.x + u * turn[0], r.y + u * turn[1], r.z + u * turn[2]);
      },
    });
    return g;
  }
  function solid(g: Group, geo: BufferGeometry, gray: number, x = 0, y = 0, z = 0) {
    const shape = geo.index ? geo.toNonIndexed() : geo;
    if (shape !== geo) geo.dispose();
    shape.translate(x, y, z);
    shape.deleteAttribute("uv");
    const color = new Color().setRGB(gray / 255, gray / 255, gray / 255).convertSRGBToLinear();
    shape.setAttribute(
      "color",
      new BufferAttribute(new Float32Array(shape.attributes.position.count * 3).fill(color.r), 3),
    );
    if (!batches.has(g)) batches.set(g, []);
    batches.get(g)!.push(shape);
  }
  function box(
    g: Group,
    gray: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    solid(g, r ? new RoundedBoxGeometry(w, h, d, 1, r) : new BoxGeometry(w, h, d), gray, x, y, z);
  }
  function tube(g: Group, gray: number, from: XYZ, to: XYZ, r: number, tip = r) {
    const a = new Vector3(...from),
      b = new Vector3(...to);
    const geo = new CylinderGeometry(tip, r, a.distanceTo(b), r < 0.3 ? 10 : 28);
    // Align the cylinder's Y axis with the segment, including vertical runs.
    const dir = b.clone().sub(a).normalize();
    const center = a.lerp(b, 0.5);
    geo.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir));
    solid(g, geo, gray, center.x, center.y, center.z);
  }
  function oval(
    g: Group,
    gray: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    angle = 0,
  ) {
    solid(g, new SphereGeometry(1, 24, 16).scale(w, h, d).rotateY(angle), gray, x, y, z);
  }
  function shade(
    g: Group,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    amount = 0.96,
    contact = unit(g),
  ) {
    const mat = new MeshBasicMaterial({
      map: soft,
      color: 0,
      depthWrite: false,
      transparent: true,
      opacity: amount,
    });
    const mesh = new Mesh(new PlaneGeometry(w, d), mat);
    mesh.rotation.x = -half;
    mesh.position.set(x, y, z);
    g.add(mesh);
    tracks.push({
      owner: contact,
      move: () => (mat.opacity = amount * (1 - smoothstep(lifted.get(contact) ?? 0, 0, 0.72))),
    });
    return mesh;
  }

  const circuit = circuits();
  function decal(
    g: Group,
    map: CanvasTexture,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    rx = -half,
    ry = 0,
  ) {
    const sheet = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ map, transparent: true, alphaTest: 0.1, side: DoubleSide }),
    );
    sheet.rotation.set(rx, ry, 0);
    sheet.position.set(x, y, z);
    g.add(sheet);
    return sheet;
  }
  function board(g: Group, x: number, y: number, z: number, w: number, d: number) {
    box(g, 27, x, y, z, w, 0.16, d, 0.052);
    decal(g, circuit, w - 0.08, d - 0.08, x, y + 0.086, z);
    for (const s of [-1, 1])
      for (const v of [-1, 1]) {
        const u = x + s * (w / 2 - 0.26),
          q = z + v * (d / 2 - 0.26);
        tube(g, 144, [u, y, q], [u, y + 0.14, q], 0.15);
        tube(g, 23, [u, y + 0.14, q], [u, y + 0.154, q], 0.076);
      }
  }
  function knurl(g: Group, x: number, y: number, z: number, r: number, h: number, amount = 36) {
    tube(g, 32, [x, y - h * 0.5, z], [x, y + h * 0.5, z], r);
    tube(g, 91, [x, y + h * 0.5, z], [x, y + h * 0.5 + 0.035, z], r * 0.95);
    for (let i = 0; i < amount; i++) {
      const a = (i / amount) * 2 * Math.PI;
      box(g, 82, x + r * Math.cos(a), y, z + r * Math.sin(a), 0.045, h * 0.91, 0.045);
    }
  }
  // Thin bevel, full-width mat, touch controls and the cable tray.
  const table = part(root);
  const top = part(table);
  const dull = new Set([top]);
  box(top, 29, 0, -1.15, 0, 150.4, 2, 64, 0.55);
  box(top, 74, 0, -0.17, 0, 150, 0.22, 63.8, 0.1);
  box(top, 13, 0, -0.08, 0, 149.8, 0.2, 63.55, 0.09);
  box(top, 64, 0, 0.03, 31.1, 147, 0.028, 0.052);
  for (const s of [-1, 1]) box(top, 68, s * 74.1, 0.03, 0, 0.056, 0.028, 62);
  box(top, 11, 0, -0.02, -28, 149, 0.14, 1);
  box(top, 16, 56, -1.94, 31.9, 19, 2, 1.3, 0.52);
  const controls = paint(768, 74, (c) => {
    c.fillStyle = "#101010";
    c.fillRect(0, 0, 768, 74);
    c.fillStyle = "white";
    c.font = "42px monospace";
    c.fillText(" 73.0   ∧  ∨  1  2  3   M", 22, 51);
  });
  decal(top, controls, 18.3, 1.59, 56, -1.94, 32.57, 0);
  box(top, 109, 51, -1.86, 32.45, 2.4, 0.59, 0.1);
  for (let i = 0; i < 6; i++) box(top, i === 5 ? 224 : 140, 54 + 1.78 * i, -1.86, 32.45, 0.53, 0.27, 0.12);
  for (let i = 0; i < 3; i++) box(top, 190, -69 + i * 1.3, -1, 32.02, 0.84, 0.14, 0.08);
  const runner = lift(part(table), 0.16, 0.56, [0, 7, -4], [0.012, -0.06, 0]);
  const weave = fabric();
  weave.wrapS = weave.wrapT = RepeatWrapping;
  weave.repeat.set(8, 3);
  const mat = new Mesh(
    new PlaneGeometry(147.77, 58),
    new MeshStandardMaterial({
      map: weave,
      roughness: 0.83,
      metalness: 0.2,
      envMapIntensity: 0.35,
      color: 0x707070,
    }),
  );
  mat.position.set(0, 0.039, 1.96);
  mat.rotation.x = -half;
  runner.add(mat);
  const strip = new Mesh(new BoxGeometry(147, 0.25, 0.58), light);
  strip.position.set(0, 0, -30.46);
  top.add(strip);
  const tray = lift(part(table), 0.22, 0.55, [0, -10, -6], [0, 0.14, 0]);
  box(tray, 18, 0, -5, -25, 126, 5.9, 12, 0.5);
  box(tray, 35, 0, -5, -3, 135, 5, 6, 0.45);
  box(tray, 56, 0, -7.42, -0.08, 123, 0.27, 0.18);
  for (const s of [-1, 1]) {
    const leg = lift(part(table, s * 66, -2, 0), 0.21, 0.56, [s * 8, -14, 0], [0, s * 0.14, s * 0.085]);
    box(leg, 21, 0, -1, 0, 10, 2, 51, 0.7);
    box(leg, 36, 0, -15, 0, 7, 30, 9, 0.45);
    box(leg, 86, 0, -29, 0, 7.3, 0.57, 9.3, 0.2);
    const pole = lift(part(leg), 0.285, 0.59, [0, -7, 0]);
    box(pole, 22, 0, -48, 0, 7.76, 37, 9.75, 0.54);
    box(pole, 49, -s * 3, -48, 4.87, 0.21, 33, 0.08);
    const foot = lift(part(pole), 0.33, 0.6, [s * 2, -6, 2], [0, s * 0.32, 0]);
    dull.add(foot);
    box(foot, 26, 0, -68, 0, 8.5, 3.8, 62, 1.35);
    box(foot, 52, 0, -68.5, 0, 8.54, 0.21, 61.2, 0.1);
    for (const z of [-26, 26]) {
      tube(foot, 11, [0, -70.95, z], [0, -69.8, z], 2.96);
      shade(foot, 0, -71, z, 19, 22);
    }
    shade(foot, 0, -71.1, 0, 31, 96, 0.86);
  }
  shade(table, 0, -73.25, 0, 222, 107, 0.8);

  // The back, driver board, slim bezel and pixel layer share the same radius.
  function curve(geo: BufferGeometry, radius: number) {
    const attr = geo.attributes.position;
    for (let i = 0; i < attr.count; i++) attr.setZ(i, attr.getZ(i) + attr.getX(i) ** 2 / (2 * radius));
    geo.computeVertexNormals();
    return geo;
  }
  function display(g: Group, w: number, h: number, r: number, map: Texture) {
    const front = lift(part(g), 0.115, 0.51, [2, 3, w * 0.211], [0.03, -0.034, -0.025]);
    const image = lift(part(front), 0.256, 0.575, [3, 3, w * 0.22], [0.022, -0.08, 0.026]);
    const pcb = lift(part(g), 0.128, 0.48, [-6, 0, w * 0.095], [-0.047, 0.063, 0.029]);
    solid(g, curve(new BoxGeometry(w + 1.55, h + 2.35, 1.9, 40), r), 24, 0, 0.05, -2.36);
    solid(pcb, curve(new BoxGeometry(w - 0.6, h - 0.9, 0.43, 40), r), 47, 0, 0, -1.04);
    const signal = decal(pcb, circuit, w - 1, h - 1.6, 0, 0, -0.8, 0);
    signal.geometry.dispose();
    signal.geometry = curve(new PlaneGeometry(w - 1, h - 1.6, 40), r) as PlaneGeometry;
    for (let i = -6; i <= 6; i++) {
      const x = (i * w) / 15;
      box(pcb, i % 2 ? 122 : 21, x, -h * 0.36, (x * x) / (2 * r) - 0.52, w * 0.05, 2, 0.56);
      box(pcb, 147, x, h * 0.42, (x * x) / (2 * r) - 0.72, w * 0.034, 0.5, 0.5);
    }
    solid(front, curve(new BoxGeometry(w + 1.65, h + 2.52, 1, 40), r), 14);
    solid(front, curve(new BoxGeometry(w + 1.44, h + 2.3, 0.18, 40), r), 39, 0, 0, 0.49);
    const reflector = lift(part(g), 0.15, 0.569, [-1.3, 1, w * 0.139], [0, 0.025, 0]);
    solid(reflector, curve(new BoxGeometry(w - 0.7, h - 0.9, 0.2, 40), r), 116, 0, 0, -0.61);
    for (let i = -6; i <= 6; i++) {
      const x = (w * i) / 14;
      for (let j = -3; j <= 3; j++)
        box(reflector, 209, x, (j * h) / 8, (x * x) / (2 * r) - 0.33, 0.63, 0.54, 0.24, 0.08);
    }
    const screen = new Mesh(curve(new PlaneGeometry(w, h, 60), r), new MeshBasicMaterial({ map }));
    screen.position.set(0, 0.35, 0.64);
    image.add(screen);
    box(front, 183, 0, -h / 2 - 0.45, 0.6, 1.24, 0.39, 0.07);
  }
  const stand = part(root, 0, 0, -27);
  box(stand, 30, 0, 1.1, 0, 10, 2.2, 8, 0.35);
  tube(stand, 51, [0, 0, 0], [0, 52, 0], 1.66);
  for (const y of [16, 44, 51]) tube(stand, 16, [0, y, 0], [0, y + 1, 0], 2.1);
  box(stand, 24, 0, 48, 1, 9, 10, 3, 0.65);
  const lg = part(root, -2, 48.6, -21.5, -0.05);
  display(lg, 70, 39.4, 148, banner);
  const cam = part(root, -1, 27.7, -19.35);
  box(cam, 12, 0, 0, 0, 9.4, 3.06, 2.9, 1.27);
  box(cam, 32, 0, 1.15, -1, 3.8, 0.7, 3.5, 0.3);
  const lens = lift(part(cam), 0.24, 0.55, [0.3, 1, 5]);
  const barrel = lift(part(cam), 0.15, 0.46, [0, 0.2, 2.7]);
  for (let i = 0; i < 5; i++)
    tube(barrel, i % 2 ? 25 : 92, [0, 0, 1.49 + i * 0.13], [0, 0, 1.59 + i * 0.13], 1.29 - i * 0.05);
  tube(lens, 79, [0, 0, 1.24], [0, 0, 2.04], 1.35);
  tube(lens, 9, [0, 0, 2.04], [0, 0, 2.26], 1.06);
  oval(lens, 15, 0, 0, 2.28, 0.88, 0.88, 0.21);
  oval(lens, 154, -0.36, 0.41, 2.45, 0.115, 0.076, 0.028);
  const glass = lift(part(lens), 0.26, 0.59, [0, 0.2, 1.74]);
  solid(glass, new TorusGeometry(1.05, 0.08, 9, 38), 138, 0, 0, 2.2);
  const optic = new Mesh(
    new CylinderGeometry(1.04, 1.04, 0.09, 36).rotateX(half),
    new MeshStandardMaterial({
      color: 0x555555,
      metalness: 0.65,
      roughness: 0.13,
      transparent: true,
      opacity: 0.32,
    }),
  );
  optic.position.z = 2.21;
  glass.add(optic);
  for (let i = 0; i < 6; i++)
    solid(lens, new TorusGeometry(0.51 + 0.076 * i, 0.026, 7, 36), i % 2 ? 52 : 24, 0, 0, 2.37);
  box(cam, 169, -1.9, 0.05, 1.48, 0.18, 0.18, 0.055);
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) box(cam, 75, s * (2.2 + i * 0.35), 0, 1.46, 0.13, 1.09, 0.12);
  const second = part(root, 21, 13.3, -14, -0.16, -0.18);
  display(second, 35.6, 21.5, 1e5, timeline());
  box(second, 21, 0, -6, -5, 3.7, 12, 2, 0.8);
  box(second, 21, 0, -12.1, -3, 21, 0.98, 14, 0.4);

  const ring = part(root, 0.2, 18, -6);
  solid(ring, new TorusGeometry(4.5, 0.86, 12, 64), 37);
  const bulb = lift(part(ring), 0.15, 0.52, [1, 0.95, 6]);
  const leds = lift(part(ring), 0.078, 0.44, [0.41, 0.4, 2.6]);
  solid(leds, new TorusGeometry(4.5, 0.4, 10, 75), 87, 0, 0, 0.26);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    box(leds, 205, 4.5 * Math.cos(a), 4.5 * Math.sin(a), 0.73, 0.26, 0.26, 0.17, 0.028);
  }
  const white = new Mesh(new TorusGeometry(4.51, 0.64, 12, 64), light);
  white.position.z = 0.52;
  bulb.add(white);
  const glow = new Mesh(
    new PlaneGeometry(23, 23),
    new MeshBasicMaterial({ map: soft, transparent: true, opacity: 0.26, depthWrite: false }),
  );
  glow.position.z = 1.3;
  bulb.add(glow);
  tube(ring, 22, [0, -17.5, 0], [0, -4, 0], 0.36);
  const plinth = lift(part(ring), 0.16, 0.5, [0, -2.61, 0]);
  tube(plinth, 21, [0, -18, 0], [0, -17, 0], 3.4);
  for (const h of [-17, -12, -6]) tube(ring, 86, [0, h, 0], [0, h + 0.64, 0], 0.57);
  tube(ring, 41, [-1, -5.7, 0], [1, -5.7, 0], 0.82);

  const consoleUnit = part(root, 56, 0.02, -7, 0, -0.18);
  const base = lift(part(consoleUnit), 0.23, 0.53, [0, -7, 0], [0, 0.38, 0]);
  tube(base, 16, [0, 0, 0], [0, 1.44, 0], 10, 9);
  box(consoleUnit, 14, 0, 19, 0, 7.9, 35, 23.8, 1.14);
  for (let i = 0; i < 23; i++) {
    box(consoleUnit, 46, 0, 36.57, -10.9 + i, 7.8, 1.8, 0.41, 0.18);
    box(consoleUnit, 51, 0, 6 + i * 1.05, 11.86, 5.8, 0.12, 0.19);
  }
  box(consoleUnit, 4, 0, 17, 12, 6.6, 29, 0.46, 0.21);
  for (const y of [11, 14, 15.5]) box(consoleUnit, 128, 0, y, 12.25, 0.42, 1.2, 0.05);
  for (const s of [-1, 1]) {
    const fins = lift(part(consoleUnit), 0.155, 0.55, [s * 25, s * 3, 3], [0.02, -s * 0.23, -s * 0.04]);
    // Sculpt both flared side panels around the narrower black inner spine.
    const panel = new BoxGeometry(0.44, 38.4, 25.9, 1, 24, 16);
    const p = panel.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 19.2,
        z = p.getZ(i) / 12.95;
      const drive = s === 1 ? 2.15 * smoothstep(-y, 0.1, 0.38) * smoothstep(z, -0.95, -0.61) : 0;
      p.setXYZ(
        i,
        s * (4.28 + 1.51 * y * y + 2 * Math.max(0, y) ** 3 + 0.68 * z * y + drive) + p.getX(i),
        20 + p.getY(i) + 1.4 * z * y,
        p.getZ(i) + 0.9 * y * y,
      );
    }
    panel.computeVertexNormals();
    solid(fins, panel, 217);
    if (s === 1) {
      box(fins, 26, 4.76, 8.85, 1, 1.3, 12.5, 23, 1);
      box(fins, 12, 5.31, 9.6, 12.64, 0.45, 10.6, 0.15, 0.05);
    }

    const inner = lift(part(consoleUnit), 0.093, 0.47, [s * 6, 1, 0], [0, -s * 0.14, 0]);
    box(inner, 47, s * 3.96, 19.5, 0, 0.44, 31, 20.36, 0.19);
    for (const k of [-1, 1])
      for (const j of [5.1, 14.2, 23.5, 33.87]) {
        tube(inner, 124, [s * 4.15, j, k * 9.44], [s * 4.43, j, k * 9.44], 0.257);
        tube(inner, 12, [s * 4.43, j, k * 9.44], [s * 4.48, j, k * 9.44], 0.14);
      }
    const boardSide = part(inner, s * 4.29, 19, 0, 0, 0, -s * half);
    board(boardSide, 0, -0.105, 0, 29.52, 19.71);
    for (let i = 0; i < 19; i++) box(boardSide, 103, -s * (4.25 + i * 0.42), 0.117, 0.13, 0.21, 0.22, 11.31);
    const fan = lift(
      part(inner, s * 3.47, 26.67, -1.15, 0, 0, -s * half),
      0.22,
      0.55,
      [s * 5.31, 1.71, 1.41],
      [0, 1.4, 0],
    );
    fan.scale.setScalar(0.9);
    tube(fan, 17, [0, -0.3, 0], [0, 0.31, 0], 6.9);
    tube(fan, 54, [0, 0.31, 0], [0, 0.69, 0], 2.12);
    solid(fan, new TorusGeometry(6.77, 0.16, 8, 58).rotateX(half), 89, 0, 0.55, 0);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 2 * Math.PI;
      solid(
        fan,
        new BoxGeometry(4.41, 0.63, 0.19).rotateY(-a + 0.39),
        61,
        4.21 * Math.cos(a),
        0.44,
        4.21 * Math.sin(a),
      );
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 2 * Math.PI;
      solid(
        fan,
        new BoxGeometry(5.43, 0.17, 0.22).rotateY(-a),
        123,
        3.85 * Math.cos(a),
        0.87,
        3.85 * Math.sin(a),
      );
    }
    tube(fan, 64, [0, 0.78, 0], [0, 0.95, 0], 1.49);
  }

  for (let i = 0; i < 42; i++)
    for (const s of [-1, 1]) box(consoleUnit, 53, s * 3.93, 2.9 + i * 0.75, 10.96, 0.6, 0.18, 2.34);
  const pad = part(root, 48, 3.4, 18, 0.29, -0.19);
  box(pad, 24, 0, -0.55, -0.16, 13.4, 2.77, 6.85, 1.35);
  const padPCB = lift(part(pad), 0.074, 0.44, [0, 1.7, -0.31]);
  board(padPCB, 0, 0.91, -0.36, 11.44, 4.73);
  const face = lift(part(pad), 0.12, 0.47, [0, 3.24, -1.1], [0.12, 0, 0]);
  box(face, 32, 0, 1.09, -0.16, 13, 0.67, 6.35, 0.33);
  box(face, 219, 0, 1.61, -1.66, 6.53, 0.61, 3.47, 0.31);
  for (let i = -3; i <= 3; i++)
    for (let j = 0; j < 3; j++)
      tube(face, 12, [i * 0.29, 1.42, 0.4 + 0.23 * j], [i * 0.29, 1.48, 0.4 + 0.23 * j], 0.065);
  for (const s of [-1, 1]) {
    const grip = lift(part(pad), 0.13, 0.53, [s * 4, 0.45, 0.24], [0, s * 0.15, 0]);
    const shell = new SphereGeometry(1, 38, 26);
    const v = shell.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const z = v.getZ(i),
        x = v.getX(i),
        y = v.getY(i);
      v.setXYZ(
        i,
        s * (5.5 + z * 1.6) + x * 2.83 * (1 - 0.44 * z),
        y * 2.21 - 0.88 * Math.max(0, z),
        0.94 + z * 5.41,
      );
    }
    shell.computeVertexNormals();
    solid(grip, shell, 209);
    tube(grip, 202, [s * 5.04, 0.8, -1.03], [s * 5.04, 2.24, -1.03], 2.31);
    box(grip, 28, s * 4.86, 0.47, -3.91, 2.73, 1.61, 1.14, 0.52);
    const buttons = lift(part(grip), 0.15, 0.56, [s * 0.18, 2.1, -0.28]);
    for (let i = 0; i < 4; i++) {
      const a = i * half,
        x = s * 5.04 + Math.cos(a) * 1.21,
        z = -1.03 + Math.sin(a) * 1.21;
      if (s > 0) {
        tube(buttons, 74, [x, 2.19, z], [x, 2.59, z], 0.49);
        const symbol = paint(96, 96, (c) => {
          c.fillStyle = "white";
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.font = "66px Arial";
          c.fillText(["○", "×", "□", "△"][i], 48, 48);
        });
        decal(buttons, symbol, 0.95, 0.95, x, 2.6, z);
      } else {
        box(buttons, 46, x, 2.42, z, i % 2 ? 0.79 : 1.04, 0.46, i % 2 ? 1.04 : 0.79, 0.16);
      }
    }
    const stick = lift(part(pad), 0.09, 0.53, [s * 0.8, 6.3, 1.54]);
    tube(face, 16, [s * 2.51, 1.29, 1.92], [s * 2.51, 1.62, 1.92], 1.39);
    tube(stick, 25, [s * 2.51, 0.85, 1.92], [s * 2.51, 2.32, 1.92], 0.62);
    tube(stick, 32, [s * 2.51, 2.19, 1.92], [s * 2.51, 2.66, 1.92], 1.05);
    solid(stick, new TorusGeometry(0.9, 0.13, 8, 32).rotateX(half), 58, s * 2.51, 2.65, 1.92);
  }
  const arm = part(root, -69, 0, -12);
  box(arm, 17, 0, 0.86, 0, 6, 1.72, 7, 0.6);
  tube(arm, 33, [0, 0, 0], [0, 10, 0], 1.66);
  for (const x of [-1, 1]) {
    tube(arm, 30, [x, 8, 0], [x - 3, 36, 10], 0.73);
    tube(arm, 26, [x - 3, 36, 10], [x + 19, 26, 26], 0.7);
  }
  for (const [x, y, z] of [
    [0, 8, 0],
    [-3, 36, 10],
    [19, 26, 26],
  ])
    tube(arm, 41, [x - 2, y, z], [x + 2, y, z], 2);
  solid(
    arm,
    new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(0, 1, 1),
        new Vector3(-5, 37, 10),
        new Vector3(19, 27, 24),
        new Vector3(22, 16, 26),
      ]),
      44,
      0.18,
      8,
    ),
    17,
  );

  const mic = part(root, -49, 19, 15, 0.34, 0.12, -0.54);
  tube(mic, 19, [0, -7.8, 0], [0, 2.7, 0], 3.29);
  for (const [h, r, shade] of [
    [-7.87, 2.88, 62],
    [-7.55, 3.36, 26],
    [-6.66, 3.38, 235],
    [-6.28, 3.38, 12],
    [2.46, 3.42, 61],
  ]) {
    tube(mic, shade, [0, h, 0], [0, h + 0.25, 0], r);
  }
  const knob = lift(part(mic, 0, -1.98, 3.33, half), 0.15, 0.52, [0.1, 0, 3.69], [0, 1.53, 0]);
  knurl(knob, 0, 0, 0, 0.94, 1.19, 40);
  box(knob, 227, 0, 0.65, 0.63, 0.078, 0.026, 0.26);
  tube(mic, 57, [0, -1.98, 3], [0, -1.98, 3.81], 0.29);
  for (let i = 0; i < 17; i++) {
    const a = 2.35 * (-1 + i / 8);
    box(mic, 149, Math.sin(a) * 1.35, -1.98 + Math.cos(a) * 1.35, 3.31, 0.073, 0.12, 0.045);
  }
  for (const s of [-1, 1]) {
    const hinge = lift(part(mic), 0.09, 0.5, [s * 4, 0, 0], [0, 0, s * 0.14]);
    box(hinge, 43, s * 3.72, -1.53, 0, 0.48, 10.43, 1.9, 0.23);
    tube(hinge, 19, [s * 3, 1, 0], [s * 4.83, 1, 0], 1.29);
    tube(hinge, 87, [s * 4.83, 1, 0], [s * 4.94, 1, 0], 0.73);
    box(hinge, 8, s * 4.94, 1, 0, 0.045, 0.93, 0.205);
  }
  const foam = lift(part(mic), 0.052, 0.5, [0, 12, 0]);
  const foamMap = fabric();
  foamMap.wrapT = foamMap.wrapS = RepeatWrapping;
  foamMap.repeat.set(3.2, 1.65);
  const textile = new MeshStandardMaterial({ map: foamMap, roughness: 0.98, metalness: 0 });
  const sleeve = new Mesh(new CylinderGeometry(3.71, 3.76, 6.6, 64, 1, true), textile);
  sleeve.position.y = 6.1;
  foam.add(sleeve);
  const endCap = new Mesh(new SphereGeometry(3.71, 64, 22, 0, Math.PI * 2, 0, half), textile);
  endCap.scale.y = 0.57;
  endCap.position.y = 9.4;
  foam.add(endCap);
  tube(foam, 15, [0, 2.83, 0], [0, 2.95, 0], 3.76);
  const core = lift(part(mic), 0.17, 0.54, [0, 3.52, 0]);
  const meshMap = paint(768, 320, (c) => {
    c.fillStyle = "#888";
    c.fillRect(0, 0, 768, 320);
    c.fillStyle = "#111";
    for (let i = 0; i < 40; i++)
      for (let j = 0; j < 96; j++) {
        c.beginPath();
        c.arc(j * 8 + 2 + (i % 2) * 4, i * 8, 3.42, 0, 7);
        c.fill();
      }
  });
  const grille = new Mesh(
    new CylinderGeometry(2.83, 2.83, 5.67, 64),
    new MeshStandardMaterial({ map: meshMap, metalness: 0.65, roughness: 0.42 }),
  );
  grille.position.y = 5.74;
  core.add(grille);
  for (const y of [2.77, 3.21, 7.99, 8.48]) tube(core, 44, [0, y, 0], [0, y + 0.23, 0], 2.96);
  tube(mic, 46, [0, 2.48, 0], [0, 4.76, 0], 1.29);
  for (let j = 0; j < 11; j++) tube(mic, 116, [0, 2.55 + j * 0.2, 0], [0, 2.6 + j * 0.2, 0], 1.37);
  const keys = part(root, -6, 0.98, 21, 0.065);
  box(keys, 25, 0, -0.17, 0, 33.2, 1.64, 13.43, 0.57);
  box(keys, 106, 0, 0.39, 0, 33.22, 0.075, 13.45, 0.035);
  box(keys, 12, 0, 0.59, 0, 32.96, 0.28, 13.23, 0.12);
  const plate = lift(part(keys), 0.08, 0.43, [0, 1.43, 0], [0.04, 0, 0]);
  board(plate, 0, 0.81, 0, 32.55, 12.81);
  const switches = lift(part(plate), 0.17, 0.54, [0, 1.85, 0], [0.04, 0, 0]);
  const legends = [
    "esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ins del",
    "~ 1 2 3 4 5 6 7 8 9 0 - = ⌫:2 home",
    "tab:1.5 Q W E R T Y U I O P [ ] |:1.5 pgup",
    "caps:1.8 A S D F G H J K L ; ' enter:2.2 pgdn",
    "shift:2.2 Z X C V B N M , . / shift:1.8 ↑ end",
    "ctrl:1.25 fn:1.25 alt:1.25 _:6.25 alt ctrl ◇ ← ↓ →",
  ];
  for (let i = 0; i < 6; i++) {
    const row = lift(
      part(switches),
      0.075 + i * 0.03,
      0.39 + i * 0.039,
      [0, 7 - i * 0.78, (i - 3) * 1.3],
      [0.08, 0, -0.065 + i * 0.023],
    );
    const z = (i - 2.5) * 2.02;
    const labels = paint(1600, 100, (c) => {
      let pos = -15.68;
      const tops = legends[i].split(" ");
      tops.forEach((text, j) => {
        const [label, units] = text.split(":");
        const w = (Number(units) || 1) * 1.96,
          x = pos + w / 2;
        const gray = i === 0 || j === 0 || j === tops.length - 1 || w > 2.6 ? 55 : i === 5 ? 99 : 180;
        box(switches, 39, x, 1.15, z, 1.48, 0.5, 1.45, 0.075);
        box(switches, 157, x, 1.5, z, 0.33, 0.31, 0.89);
        box(switches, 157, x, 1.5, z, 0.89, 0.31, 0.33);
        const key = new RoundedBoxGeometry(w - 0.12, 1, 1.82, 1, 0.155);
        const v = key.attributes.position;
        for (let k = 0; k < v.count; k++) {
          const a = v.getY(k) + 0.5;
          v.setX(k, v.getX(k) * (1 - (0.27 * a) / w));
          v.setZ(k, v.getZ(k) * (1 - 0.167 * a));
        }
        key.computeVertexNormals();
        solid(row, key, gray, x, 2.1, z);
        c.textBaseline = "middle";
        c.textAlign = "center";
        c.fillStyle = gray > 145 ? "#161616" : "#eee";
        c.font = label.length > 1 ? "600 21px Arial" : "bold 30px Arial";
        if (label !== "_") c.fillText(label, (x + 16) * 50, 48, 42 * w - 0.26);
        if (label === "F" || label === "J") box(row, 75, x, 2.605, z + 0.49, 0.36, 0.025, 0.048);
        pos += w;
      });
    });
    decal(row, labels, 32, 2, 0, 2.61, z);
  }
  const dial = lift(part(keys, 14.61, 1.98, -5.15), 0.19, 0.49, [1.34, 6.6, -2.3], [0, 2.2, 0.15]);
  knurl(dial, 0, 0, 0, 1.03, 1.65, 46);
  box(dial, 210, 0, 0.87, -0.67, 0.074, 0.025, 0.4);
  tube(dial, 144, [0, -1.47, 0], [0, -0.82, 0], 0.28);

  const mouse = part(root, 23, 0.65, 20, 0, -0.14);
  const baseShell = new RoundedBoxGeometry(6.7, 1.22, 11.87, 4, 0.6);
  const vb = baseShell.attributes.position;
  for (let i = 0; i < vb.count; i++) {
    const f = vb.getZ(i) / 5.94;
    vb.setX(i, vb.getX(i) * (1 - 0.59 * f ** 8 - 0.11 * Math.cos(4 * f + 0.6)));
  }
  baseShell.computeVertexNormals();
  solid(mouse, baseShell, 21);
  const chip = lift(part(mouse), 0.102, 0.477, [-0.64, 2.69, -0.74], [0.08, 0, 0]);
  board(chip, 0, 0.71, -1.26, 4.35, 6.6);
  box(chip, 15, 0, 1.02, 0, 1.25, 0.48, 1.25, 0.06);
  box(chip, 72, 0, 0.9, 3.54, 2.69, 0.55, 2.52, 0.11);
  for (const s of [-1, 1]) {
    box(chip, 15, s * 1.35, 1.28, -3.1, 0.78, 0.85, 1.85, 0.1);
    box(chip, 194, s * 1.35, 1.73, -3.5, 0.51, 0.21, 0.62, 0.06);
  }
  const wheel = lift(
    part(mouse, 0, 2.43, -2.65, 0, 0, half),
    0.176,
    0.53,
    [-0.55, 5.41, -2.62],
    [1.58, 0, 0],
  );
  knurl(wheel, 0, 0, 0, 0.99, 0.78, 42);
  tube(wheel, 77, [0, -1.04, 0], [0, 1.04, 0], 0.22);
  const palm = lift(part(mouse), 0.072, 0.48, [0.92, 7.14, 1.75], [0.22, 0.04, 0.05]);
  // One continuous domed shell, with two independently travelling click panels.
  function skin(g: Group, min: number, max: number, u0: number, u1: number, gray: number) {
    const geo = new PlaneGeometry(1, 1, 30, 30),
      v = geo.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const u = (u0 + (u1 - u0) * (v.getX(i) + 0.5)) * half;
      const f = min + (max - min) * (0.5 - v.getY(i));
      const radius = Math.sqrt(1 - f ** 6);
      const width = 3.36 * (1 - 0.085 * Math.cos(4 * f + 0.6)) * radius;
      v.setXYZ(
        i,
        Math.sin(u) * width,
        0.52 + (2.93 + 0.8 * f) * Math.cos(u) * Math.sqrt(1 - f ** 4),
        f * 5.96,
      );
    }
    geo.computeVertexNormals();
    solid(g, geo, gray);
  }
  skin(palm, -0.094, 1, -1, 1, 37);
  for (const s of [-1, 1]) {
    const button = lift(part(palm), 0.17, 0.58, [s * 1.75, 1.06, -0.45], [0, 0.16 * s, 0.06 * s]);
    skin(button, -1, -0.101, s === 1 ? 0.06 : -1, s === 1 ? 1 : -0.06, 46);
    box(mouse, 68, s * 2.85, 0.48, -0.4, 0.15, 0.41, 1.74, 0.06);
  }
  box(palm, 138, 0, 3.36, 0.34, 0.41, 0.13, 0.61, 0.062);
  const notebook = new Group();
  for (const [object, x, z, w, d] of [
    [mic, -69, -12, 10, 9],
    [ring, 0, -6, 9, 10],
    [consoleUnit, 56, -7, 31, 34],
    [second, 22, -14, 31, 22],
    [notebook, -20, -3, 54, 34],
    [keys, -6, 21, 48, 21],
    [mouse, 23, 20, 12, 16],
    [pad, 48, 18, 24, 16],
  ] as const) {
    shade(top, x, 0.07, z, w, d, 0.9, object);
    shade(top, x, 0.08, z, w * 0.76, d * 0.63, 0.83, object);
  }
  for (const [g, list] of batches) {
    g.add(new Mesh(mergeGeometries(list), dull.has(g) ? matte : surface));
    for (const geo of list) geo.dispose();
  }
  batches.clear();
  return {
    root,
    notebook,
    table,
    stand,
    lg,
    cam,
    second,
    ring,
    consoleUnit,
    pad,
    arm,
    mic,
    keys,
    mouse,
    times,
    lifted,
    update(wide: number) {
      for (const { move, owner } of tracks) move((times.get(owner) ?? 0) * 0.6, wide);
    },
  };
}
