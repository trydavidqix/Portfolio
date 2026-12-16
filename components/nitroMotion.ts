import {
  CanvasTexture,
  DirectionalLight,
  EquirectangularReflectionMapping,
  Group,
  HemisphereLight,
  Material,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import { makeNitro } from "./nitroParts";

const { smoothstep, lerp } = MathUtils;

function studio() {
  const panel = document.createElement("canvas");
  panel.width = 512;
  panel.height = 256;
  const ctx = panel.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  for (const [pos, color] of [
    [0, "#404040"],
    [0.23, "#dadada"],
    [0.29, "#181818"],
    [0.47, "#070707"],
    [0.5, "#f7f7f7"],
    [0.52, "#999999"],
    [0.59, "#111111"],
    [1, "#222222"],
  ] as const)
    grad.addColorStop(pos, color);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "#fff";
  ctx.fillRect(25, 70, 98, 19);
  ctx.fillRect(386, 17, 21, 106);
  ctx.fillRect(160, 34, 8, 90);
  const texture = new CanvasTexture(panel);
  texture.mapping = EquirectangularReflectionMapping;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

type Laptop = ReturnType<typeof makeNitro>;

// Every pose depends only on the page position. No cumulative rotation or autoplay.
export function pose(model: Laptop, t: number, x: number, y: number, wide: number) {
  const {
    root,
    lid,
    screen,
    wallpaper,
    deck,
    keys,
    pad,
    shell,
    board,
    battery,
    cooling,
    fans,
    rotors,
    memory,
    ssd,
    screws,
    vents,
  } = model;
  const open = smoothstep(t, 0.008, 0.27);
  const displace = smoothstep(t, 0.29, 0.93);
  const base = smoothstep(t, 0.26, 0.72);
  const air = smoothstep(t, 0.38, 0.85);
  const detail = smoothstep(t, 0.48, 0.95);
  const drift = smoothstep(t, 0.15, 0.65);
  const end = smoothstep(t, 0.65, 1);
  const rise = displace * (18.6 - wide * 4.7);
  const spread = 0.85 + wide * 0.9;
  root.rotation.set(
    0.72 - open * 0.33 + base * 0.055 - air * 0.211 + y * 0.075,
    0.64 - open * 1.17 + drift * 1.04 - end * 0.92 + x * 0.155,
    -0.035 + open * 0.073 - drift * 0.105 + end * 0.112,
    "ZXY",
  );
  lid.position.set(-7.3 * wide * displace, 1.42 + rise + detail * 4, -11.46 - 6.4 * displace);
  lid.rotation.x = lerp(Math.PI / 2, -0.23, open) - air * 0.24;
  screen.position.z = detail * (4.4 + wide * 1.75);
  wallpaper.color.setScalar(0.04 + 0.96 * smoothstep(t, 0.09, 0.24));
  deck.position.set(-4.3 * wide * displace, rise, displace * 3.25);
  deck.rotation.x = displace * 0.107;
  keys.position.y = detail * 1.72;
  keys.rotation.x = detail * 0.09;
  pad.position.set(1.4 * detail, detail * 1.95, detail * 2.7);

  shell.position.set(wide * 5.7 * base, -base * (16.9 - 2 * wide) - detail * 2.4, base * 0.6);
  board.position.set(wide * 3.1 * displace, -displace * 2.1, displace * 1.24);
  board.rotation.x = displace * 0.135;
  cooling.position.set(wide * 1.7 * displace, 0.12 + air * (4.15 - wide * 1.35), air * 4.3);
  cooling.rotation.x = air * 0.26;
  battery.position.set(-displace * 5.9 * wide, -0.04 - (9.3 - 1.6 * wide) * displace, 8.52 + detail * 4.8);
  battery.rotation.x = detail * 0.085;
  ssd.position.set(-9.75 - detail * 11 * spread, 0.12 + detail * 2.38, 0.1 + detail * 6.75);
  ssd.rotation.set(detail * 0.26, 0.26 * detail, detail * 0.2);

  for (let i = 0; i < 2; i++) {
    const sign = 2 * i - 1;
    fans[i].position.set(
      sign * (12.42 + air * 6.6 * spread),
      0.01 + (7.13 - 1.1 * wide) * air,
      -7.33 + air * 6.1,
    );
    fans[i].rotation.set(air * 0.56, 0, sign * air * 0.14);
    rotors[i].rotation.y = sign * (t * 7 + air * 6);
    vents[i].position.set(sign * (12 + air * 7 * spread), air * 4.6, -11.8 - air * 2.8);
    memory[i].position.set(
      detail * (20.7 + wide * 8.4 + i * 1.17),
      detail * (2.45 - i * 2.95),
      -0.42 + i * 3.36 + detail * 5.14,
    );
    memory[i].rotation.set(0.3 * detail, -0.1 * detail, -0.22 * detail);
  }
  screws.forEach((s, i) => {
    const sign = i < 3 ? -1 : 1;
    const k = smoothstep(t, 0.29 + 0.02 * (i % 3), 0.69 + 0.041 * (i % 3));
    s.position.set(
      sign * (17.36 + k * (3.25 + 1.15 * (i % 3)) * spread),
      -0.37 - k * (5 + (i % 3) * 2.12),
      -10.8 + (i % 3) * 10.8,
    );
    s.rotation.set(k * 0.6, k * 5, -sign * k * 0.67);
  });
}

// Measure the projected corners of the moving groups, including the opened display.
// A single perspective camera can then fill either a tall phone or a wide monitor.
function autoFrame(root: Group, camera: PerspectiveCamera) {
  const corners: { node: Mesh; points: Vector3[] }[] = [];
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
    const { min, max } = node.geometry.boundingBox!;
    const points = [];
    for (const x of [min.x, max.x])
      for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) points.push(new Vector3(x, y, z));
    corners.push({ node, points });
  });
  const point = new Vector3();
  return (aspect: number, landscape: number, progress: number) => {
    let l = Infinity,
      r = -Infinity,
      b = Infinity,
      top = -Infinity;
    root.updateMatrixWorld(true);
    for (const item of corners)
      for (const p of item.points) {
        point.copy(p).applyMatrix4(item.node.matrixWorld);
        const depth = camera.position.z - point.z,
          x = point.x / depth,
          y = point.y / depth;
        l = Math.min(l, x);
        r = Math.max(r, x);
        b = Math.min(b, y);
        top = Math.max(top, y);
      }
    const minHeight = (0.262 + 0.076 * smoothstep(progress, 0.08, 0.3)) * landscape;
    const height = Math.max((r - l) / aspect / (0.94 - 0.061 * landscape), (top - b) / 0.94, minHeight);
    camera.aspect = aspect;
    camera.fov = MathUtils.radToDeg(2 * Math.atan(height / 2));
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = (r + l) / (height * aspect);
    camera.projectionMatrix.elements[9] = (top + b) / height;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  };
}

function notebook(camera: PerspectiveCamera) {
  const model = makeNitro();
  const fit = autoFrame(model.root, camera);
  return {
    root: model.root,
    update(t: number, x: number, y: number, w: number, h: number) {
      const wide = smoothstep(w / h, 0.84, 1.72);
      pose(model, t, x, y, wide);
      fit(w / h, wide, t);
    },
  };
}

export function mountNitro(
  node: HTMLElement,
  createModel: (
    camera: PerspectiveCamera,
    node: HTMLElement,
  ) => ReturnType<typeof notebook> & {
    render?: (renderer: WebGLRenderer, scene: Scene, camera: PerspectiveCamera) => void;
    dispose?: () => void;
  } = notebook,
) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  const canvas = renderer.domElement;
  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 1, 280);
  camera.position.z = 124;
  const model = createModel(camera, node);
  scene.add(model.root, new HemisphereLight(0xffffff, 0x888888, 0.68));
  scene.environment = studio();
  scene.environmentIntensity = 1.04;
  for (const [x, y, z, power] of [
    [-32, 32, 28, 1.95],
    [12, 13, -37, 5.6],
    [40, 5, 7, 1.5],
    [-22, 0, -12, 1.1],
  ]) {
    const lamp = new DirectionalLight(0xffffff, power);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }

  scene.children.forEach((child) => {
    if (child instanceof DirectionalLight || child instanceof HemisphereLight) child.layers.enableAll();
  });
  let w = 0,
    h = 0;
  node.append(canvas);
  return {
    render(t: number, x: number, y: number) {
      if (w !== node.clientWidth || h !== node.clientHeight) {
        w = Math.max(node.clientWidth, 1);
        h = Math.max(node.clientHeight, 1);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2, Math.sqrt(1700000 / (w * h))));
        renderer.setSize(w, h, false);
      }
      model.update(t, x, y, w, h);
      if (model.render) model.render(renderer, scene, camera);
      else renderer.render(scene, camera);
    },
    dispose() {
      model.dispose?.();
      const materials = new Set<Material>();
      scene.traverse((object) => {
        if (object instanceof Mesh) {
          object.geometry.dispose();
          materials.add(object.material);
        }
      });
      for (const material of materials) {
        if ("map" in material && material.map instanceof Texture) material.map.dispose();
        material.dispose();
      }
      scene.environment?.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
