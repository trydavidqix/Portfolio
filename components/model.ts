import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  Shape,
  ExtrudeGeometry,
  HemisphereLight,
  DirectionalLight,
  RingGeometry,
  MeshBasicMaterial,
  DoubleSide,
  CanvasTexture,
  MeshMatcapMaterial,
  SRGBColorSpace,
  SphereGeometry,
} from "three";

// A studio lighting gradient keeps the chrome reflections cheap on mobile GPUs.
function silver() {
  const map = document.createElement("canvas");
  map.width = map.height = 256;
  const ctx = map.getContext("2d")!;
  const light = ctx.createLinearGradient(46, 8, 194, 249);
  [
    "#2d2d2d",
    "#cacaca",
    "#323232",
    "#797979",
    "#f4f4f4",
    "#ffffff",
    "#acacac",
    "#272727",
    "#9a9a9a",
    "#232323",
    "#e0e0e0",
  ].forEach((colour, i) => light.addColorStop(i / 10, colour));
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new CanvasTexture(map);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function mount(node: HTMLDivElement) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 1, 600);
  camera.position.z = 144;
  const logo = new Group();
  const texture = silver();
  const face = new MeshMatcapMaterial({ matcap: texture });
  const edge = new MeshStandardMaterial({ color: 0x727272, metalness: 0.47, roughness: 0.3 });
  const dot = new MeshStandardMaterial({
    color: 0x898989,
    emissive: 0x636363,
    metalness: 0.56,
    roughness: 0.15,
  });
  const d = new Shape();
  d.moveTo(0, 36);
  d.lineTo(22, 36);
  d.bezierCurveTo(46, 36, 46, 0, 22, 0);
  d.lineTo(0, 0);
  d.lineTo(0, 24);
  d.lineTo(11, 24);
  d.lineTo(11, 9);
  d.lineTo(21, 9);
  d.bezierCurveTo(32, 9, 32, 27, 21, 27);
  d.lineTo(0, 27);
  d.closePath();
  const w = new Shape();
  w.moveTo(35, 36);
  [
    [47, 36],
    [54, 15],
    [61, 36],
    [71, 36],
    [78, 15],
    [85, 36],
    [97, 36],
    [83, 0],
    [73, 0],
    [66, 19],
    [59, 0],
    [48, 0],
  ].forEach(([x, y]) => w.lineTo(x, y));
  w.closePath();
  const circle = new Shape();
  circle.absarc(94, 5, 5.5, 0, Math.PI * 2, false);
  for (const s of [d, w, circle]) {
    const geometry = new ExtrudeGeometry(s, {
      depth: 7,
      bevelThickness: 1,
      bevelSize: 0.65,
      bevelSegments: 4,
      curveSegments: 26,
    });
    geometry.translate(-49, -18, -3.5);
    const mesh = new Mesh(geometry, [s === circle ? dot : face, edge]);
    if (s !== circle) mesh.matrix.makeShear(0, 0, 0.24, 0, 0, 0);
    if (s !== circle) mesh.matrixAutoUpdate = false;
    logo.add(mesh);
  }
  scene.add(logo, new HemisphereLight(0xfbfbfb, 0x3a3a3a, 1.9));
  for (const [x, y, z, colour, intensity] of [
    [-2, 4, 3, 0xffffff, 3],
    [3, 1, -1, 0x979797, 7],
    [0, -3, 1, 0x8c8c8c, 1.8],
  ]) {
    const light = new DirectionalLight(new Color(colour), intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const satellite = new MeshBasicMaterial({ color: 0xcecece });
  const rings = [60, 65].map((r, i) => {
    const ring = new Mesh(
      new RingGeometry(r, r + 0.24, 192),
      new MeshBasicMaterial({
        color: 0x838383,
        side: DoubleSide,
        transparent: true,
        opacity: 0.74 - i * 0.27,
      }),
    );
    ring.rotation.set(1.25, 0.48 + i * 0.13, 0, "ZXY");
    ring.rotation.z = -0.29 - i * 0.065;
    const star = new Mesh(new SphereGeometry(0.73 - i * 0.3, 12, 10), satellite);
    ring.add(star);
    scene.add(ring);
    return ring;
  });
  let running = false,
    raf = 0,
    yaw = 0,
    pitch = 0,
    last = 0;
  const pointer = (e: PointerEvent) => {
    const rect = node.getBoundingClientRect();
    yaw = (e.clientX - rect.left) / rect.width - 0.5;
    pitch = (e.clientY - rect.top) / rect.height - 0.5;
  };
  const reset = () => {
    yaw = 0;
    pitch = 0;
  };
  const resize = () => {
    camera.aspect = node.clientWidth / node.clientHeight;
    camera.position.z = Math.max(140, 224 / camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(node.clientWidth, node.clientHeight);
    renderer.render(scene, camera);
  };
  function animate(now: number) {
    if (!running) return;
    raf = requestAnimationFrame(animate);
    if (now - last < 33) return;
    last = now;
    const rect = node.getBoundingClientRect();
    const scroll = Math.max(-0.55, Math.min(0.55, (rect.top + rect.height * 0.5) / window.innerHeight - 0.5));
    logo.rotation.x += (pitch * 0.7 + 0.08 + Math.sin(now * 0.00078) * 0.1 - logo.rotation.x) * 0.1;
    logo.rotation.y +=
      (yaw * 0.92 + scroll * 0.84 - 0.23 + Math.cos(now * 0.0007) * 0.19 - logo.rotation.y) * 0.1;
    logo.rotation.z = 0.08 + Math.sin(now * 0.0005) * 0.045;
    logo.position.y = Math.sin(now * 0.001) * 2;
    rings[1].rotation.x = 1.28 + Math.sin(now * 0.00039) * 0.1;
    rings.forEach((ring, i) => {
      const phase = now * 0.00047 + i * 3;
      const radius = ring.geometry.parameters.innerRadius;
      ring.children[0].position.set(radius * Math.sin(phase), radius * Math.cos(phase), 0);
    });
    renderer.render(scene, camera);
  }
  node.addEventListener("pointermove", pointer);
  node.addEventListener("pointerleave", reset);
  const observer = new ResizeObserver(resize);
  observer.observe(node);
  resize();
  node.appendChild(renderer.domElement);
  node.classList.add("ready");
  return {
    setActive(on: boolean) {
      if (on === running) return;
      running = on;
      if (on) animate(performance.now());
      else cancelAnimationFrame(raf);
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      node.removeEventListener("pointermove", pointer);
      node.removeEventListener("pointerleave", reset);
      observer.disconnect();
      scene.traverse((obj) => {
        if (obj instanceof Mesh) obj.geometry.dispose();
      });
      [face, edge, dot, texture, satellite, ...rings.map((r) => r.material)].forEach((m) => m.dispose());
      renderer.dispose();
      renderer.domElement.remove();
      node.classList.remove("ready");
    },
  };
}
