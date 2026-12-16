import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RingGeometry,
  TubeGeometry,
  Vector3,
  TorusGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { circuits, desktop, keyboard, lidFinish, pack } from "./nitroSurfaces";

// Centimetres, with the origin between the two fans and the palm rest.
// Batch metal details by rigid body so each fin, port and screw doesn't cost a draw call.
export function makeNitro(display = desktop()) {
  const root = new Group();
  const batches = new Map<Group, BufferGeometry[]>();
  const enamel = new MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.64 });

  // Two long softboxes glint along the chamfers as the camera travels.
  function finish(material: MeshStandardMaterial) {
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        vec3 eye = normalize(vViewPosition);
        float grazing = pow(1.0 - abs(dot(eye, normal)), 3.0);
        float strip = pow(max(0.0,cos(0.135*vViewPosition.x - 0.081*vViewPosition.y)), 9.0);
        float edge = smoothstep(0.46, 1.0, abs(normal.x - 0.7*normal.y));
        outgoingLight = outgoingLight * vec3(0.77) +
          vec3(grazing * (0.026 + 0.40*strip) + edge * strip * 0.16);
        #include <opaque_fragment>`,
      );
    };
    return material;
  }
  finish(enamel);

  function group(parent = root) {
    const part = new Group();
    parent.add(part);
    return part;
  }
  function solid(parent: Group, geometry: BufferGeometry, shade: number, x: number, y: number, z: number) {
    const geo = geometry.index ? geometry.toNonIndexed() : geometry;
    if (geo !== geometry) geometry.dispose();
    geo.translate(x, y, z);
    geo.deleteAttribute("uv");
    const color = new Color(shade, shade, shade).convertSRGBToLinear();
    const rgb = new Float32Array(geo.attributes.position.count * 3);
    rgb.fill(color.r);
    geo.setAttribute("color", new BufferAttribute(rgb, 3));
    if (!batches.has(parent)) batches.set(parent, []);
    batches.get(parent)!.push(geo);
  }
  function box(
    part: Group,
    gray: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    radius = 0,
    yaw = 0,
  ) {
    const geo = radius ? new RoundedBoxGeometry(w, h, d, 1, radius) : new BoxGeometry(w, h, d);
    solid(part, geo.rotateY(yaw), gray / 255, x, y, z);
  }
  function drum(part: Group, gray: number, x: number, y: number, z: number, radius: number, h: number) {
    solid(part, new CylinderGeometry(radius, radius, h, radius < 0.45 ? 10 : 52), gray / 255, x, y, z);
  }
  function print(
    part: Group,
    map: CanvasTexture,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    angle = -Math.PI / 2,
    lit = false,
  ) {
    const material = lit
      ? new MeshBasicMaterial({ map })
      : finish(new MeshStandardMaterial({ map, roughness: 0.37, metalness: 0.56 }));
    const mesh = new Mesh(new PlaneGeometry(w, h), material);
    mesh.position.set(x, y, z);
    mesh.rotation.x = angle;
    part.add(mesh);
    return material;
  }

  const shell = group(),
    deck = group(),
    keys = group(deck),
    lid = group(),
    screen = group(lid);
  const board = group(),
    cooling = group(),
    battery = group(),
    pad = group(deck);
  const vents: Group[] = [],
    fans: Group[] = [],
    rotors: Group[] = [],
    screws: Group[] = [];
  const memory: Group[] = [];
  const ssd = group();

  // The lid turns about its lower edge. The bezel separates from the metal backing.
  box(lid, 60, 0, 11.86, -0.17, 35.96, 23.72, 0.44, 0.19);
  print(lid, lidFinish(), 35.54, 23.28, 0, 11.86, -0.396, Math.PI);
  box(screen, 22, 0, 11.86, 0.1, 35.8, 23.62, 0.29, 0.13);
  const wallpaper = print(screen, display, 34.88, 21.8, 0, 12.15, 0.254, 0, true);
  box(screen, 102, 0, 23.35, 0.26, 0.46, 0.22, 0.03, 0.01);
  box(screen, 10, 0, 23.35, 0.28, 0.17, 0.17, 0.03);
  for (const side of [-1, 1]) {
    box(screen, 155, side * 0.54, 23.35, 0.259, 0.07, 0.07, 0.015);
    box(screen, 150, side * 0.12, 0.69, 0.26, 0.16, 0.29, 0.02);
    solid(lid, new CylinderGeometry(0.39, 0.39, 4.2, 24).rotateZ(Math.PI / 2), 0.3, side * 13.4, 0, 0);
    box(deck, 32, side * 13.4, 0.95, -11.47, 4.38, 0.8, 1.52, 0.14);
  }

  // Machined edges, intake vents and ports.
  box(shell, 39, 0, -0.81, 0, 35.72, 0.52, 24.62, 0.23);
  box(shell, 20, 0, -0.55, 0, 35.91, 0.16, 24.78, 0.078);
  box(shell, 54, 0, -0.48, 0, 35.56, 0.1, 24.52);
  box(shell, 47, 0, -0.13, 12.24, 35.9, 0.88, 0.4, 0.15);
  box(shell, 74, 0, -0.49, 12.32, 35.6, 0.09, 0.23, 0.04);
  box(shell, 23, 0, -0.07, -12.15, 35.7, 0.78, 0.3, 0.12);
  box(shell, 29, 0, -0.28, 7.88, 27.5, 0.19, 7.4, 0.06);
  for (let n = 0; n < 9; n++) box(shell, 61, (n - 4) * 3.11, -0.17, 7.88, 0.11, 0.16, 7.15);
  box(shell, 18, 0, -0.405, -2.62, 33.9, 0.08, 17, 0.04);
  for (let i = 0; i < 56; i++) {
    box(shell, 60, (i - 27.5) * 0.58, -0.338, -5.7, 0.16, 0.06, 9.5, 0, 0.16);
  }
  for (const side of [-1, 1]) {
    box(shell, 27, side * 17.82, -0.11, 0, 0.28, 0.85, 24.5, 0.11);
    box(shell, 12, side * 17.98, 0, -8.2, 0.08, 0.72, 5.9);
    for (let n = 0; n < 16; n++) box(shell, 76, side * 18, 0, -11 + n * 0.37, 0.12, 0.74, 0.12, 0, 0.18);
    for (const [pos, width] of [
      [-3.75, 1.52],
      [-1.43, 1.52],
      [0.59, 0.95],
      [2.05, 0.48],
    ]) {
      box(shell, 114, side * 17.96, -0.06, pos, 0.08, 0.57, width, 0.04);
      box(shell, 4, side * 18.012, -0.06, pos, 0.05, 0.45, width - 0.09);
      box(shell, 74, side * 18.05, 0.04, pos, 0.02, 0.11, width * 0.75);
    }
    const vent = group();
    vents.push(vent);
    box(vent, 18, 0, 0, 0, 7.18, 0.91, 1.17, 0.1);
    for (let i = 0; i < 32; i++) box(vent, 105, i * 0.22 - 3.42, 0, 0, 0.08, 0.97, 1.21);
    for (const z of [-10.8, 0.7, 10.8]) {
      const screw = group();
      screws.push(screw);
      drum(screw, 170, 0, 0, 0, 0.225, 0.12);
      drum(screw, 125, 0, -0.36, 0, 0.093, 0.6);
      box(screw, 24, 0, 0.064, 0, 0.27, 0.015, 0.06);
      box(screw, 24, 0, 0.064, 0, 0.06, 0.015, 0.27);
      screw.position.set(side * 17.36, -0.37, z);
    }
  }

  box(deck, 72, 0, 0.495, 0, 36, 0.45, 25, 0.2);
  box(deck, 47, 0, 0.665, 0, 35.94, 0.25, 24.94, 0.11);
  box(deck, 13, 0, 0.79, -3.3, 33.85, 0.06, 12.13, 0.03);
  box(keys, 24, 0, 0.844, -3.3, 33.54, 0.07, 11.83, 0.035);
  // Map the key legends onto individual bevelled caps, batched into one draw call.
  const keyboardArt = keyboard();
  const caps = keyboardArt.caps.map(({ x, y, w, h }) => {
    const width = (w * 33.42) / 1664,
      depth = (h * 11.7) / 560;
    const cap = new RoundedBoxGeometry(width, 0.135, depth, 1, 0.062);
    const { position, uv } = cap.attributes;
    for (let n = 0; n < position.count; n++) {
      if (position.getY(n) < 0) uv.setXY(n, 0.001, 0.999);
      else
        uv.setXY(
          n,
          (x + w * (0.5 + position.getX(n) / width)) / 1664,
          1 - (y + h * (0.5 + position.getZ(n) / depth)) / 560,
        );
    }
    return cap.translate(((x + w / 2) * 33.42) / 1664 - 16.71, 0.941, ((y + h / 2) * 11.7) / 560 - 9.15);
  });
  keys.add(new Mesh(mergeGeometries(caps), new MeshBasicMaterial({ map: keyboardArt.map })));
  caps.forEach((cap) => cap.dispose());
  box(deck, 8, -2.7, 0.8, 7.48, 12.02, 0.07, 7.5, 0.035);
  box(pad, 114, -2.7, 0.844, 7.48, 11.9, 0.065, 7.37, 0.03);
  box(pad, 52, -2.7, 0.876, 7.48, 11.78, 0.046, 7.25, 0.02);
  for (let i = 0; i < 94; i++) box(deck, 18, (i - 46.5) * 0.33, 0.795, -10.07, 0.145, 0.02, 0.62, 0, 0.45);
  box(deck, 235, 13.5, 0.45, 12.506, 0.55, 0.046, 0.02);

  // The processor and graphics dies stay attached to the main board.
  box(board, 98, 0, -0.27, -3.22, 33.85, 0.16, 16.92, 0.07);
  print(board, circuits(), 33.78, 16.85, 0, -0.18, -3.22);
  for (const side of [-1, 1]) {
    const x = side * 4.05;
    box(board, 165, x, -0.115, -5.68, 5.85, 0.12, 5.18, 0.06);
    box(board, 22, x, -0.022, -5.68, 4.74, 0.09, 4, 0.045);
    box(board, 179, x, 0.057, -5.68, 2.67, 0.09, 2.23, 0.04);
    box(board, 206, x, 0.116, -5.68, 2.34, 0.037, 1.91);
    for (let j = 0; j < 8; j++) {
      box(board, 26, x + (j - 3.5) * 0.79, -0.09, -9.6, 0.62, 0.22, 1.05, 0.055);
      drum(board, 153, x + (j - 3.5) * 0.79, -0.03, -10.86, 0.25, 0.37);
      box(
        board,
        122,
        side * (8.45 + Math.floor(j / 4) * 4.3),
        -0.09,
        -7.3 + (j % 4) * 1.03,
        1.08,
        0.19,
        0.66,
      );
      box(board, 31, side * (9.64 + Math.floor(j / 4) * 4.3), -0.06, -7.3 + (j % 4) * 1.03, 0.99, 0.24, 0.8);
    }
    for (let j = 0; j < 4; j++) {
      box(board, 15, side * (5.48 + j * 2.9), -0.09, -0.58, 2.4, 0.22, 2.24, 0.07);
      for (let k = 0; k < 8; k++)
        box(board, 190, side * (4.51 + j * 2.9 + k * 0.27), -0.08, 0.73, 0.11, 0.14, 0.38);
      box(board, 14, side * (8.1 + j * 1.83), -0.045, 2.67, 1.58, 0.29, 1.63, 0.06);
      box(board, 139, side * 16.5, 0, -3.6 + j * 2.08, 1.15, 0.42, 1.58, 0.08);
    }
    for (const z of [-7.8, -3.57, 3.8]) {
      drum(board, 164, side * 6.58, -0.07, z, 0.29, 0.18);
      drum(board, 24, side * 6.58, 0.028, z, 0.14, 0.02);
    }

    // Blowers, rotating impellers, mounting tabs and sinks.
    const fan = group(),
      rotor = group(fan);
    fans.push(fan);
    rotors.push(rotor);
    drum(fan, 23, 0, -0.17, 0, 3.92, 0.18);
    solid(fan, new TorusGeometry(3.77, 0.19, 7, 60).rotateX(Math.PI / 2), 0.47, 0, 0.1, 0);
    solid(fan, new RingGeometry(3.44, 3.91, 60).rotateX(-Math.PI / 2), 0.49, 0, 0.275, 0);
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      box(rotor, 171, Math.sin(a) * 2.37, 0.05, Math.cos(a) * 2.37, 0.113, 0.34, 2.4, 0, a + 0.38);
    }
    drum(rotor, 37, 0, 0.15, 0, 1.37, 0.27);
    drum(rotor, 81, 0, 0.305, 0, 1.17, 0.07);
    drum(rotor, 34, 0, 0.35, 0, 1.05, 0.03);
    drum(rotor, 175, 0, 0.395, 0, 0.28, 0.065);
    for (const corner of [-1, 1]) {
      box(fan, 66, corner * 3.1, -0.05, 2.61, 1.35, 0.35, 1.35, 0.14, Math.PI / 4);
      drum(fan, 162, corner * 3.19, 0.15, 2.83, 0.26, 0.1);
      drum(fan, 22, corner * 3.19, 0.208, 2.83, 0.125, 0.026);
    }
    box(cooling, 89, x, -0.025, -5.68, 5.84, 0.17, 4.31, 0.08);
    box(cooling, 35, x, 0.09, -5.68, 5.54, 0.1, 3.92, 0.05);
    for (const z of [-7.39, -3.97]) drum(cooling, 191, x + side * 2.39, 0.16, z, 0.26, 0.19);
  }
  for (let i = 0; i < 3; i++) {
    const d = (i - 1) * 0.78;
    const curve = new CatmullRomCurve3(
      [
        [-12.18, -10.78],
        [-8.23 + d, -9.63],
        [-6.3, -6.5 + d],
        [-3.4, -5.67 + d],
        [3.3, -5.67 + d],
        [6.8, -6.14 + d],
        [8.72 - d, -9.56],
        [12.35, -10.78],
      ].map(([x, z]) => new Vector3(x, 0, z)),
    );
    const tube = new TubeGeometry(curve, 48, 0.34, 9, false);
    solid(cooling, tube.scale(1, 0.59, 1), 0.79, 0, 0.29, -0.22 * i);
  }

  for (let i = 0; i < 2; i++) {
    const stick = group();
    memory.push(stick);
    box(stick, 79, 0, 0, 0, 6.72, 0.12, 2.89, 0.045);
    for (let n = 0; n < 4; n++) box(stick, 19, (n - 1.5) * 1.57, 0.13, 0, 1.3, 0.17, 1.83, 0.05);
    for (let n = 0; n < 38; n++) box(stick, 197, (n - 18.5) * 0.17, 0.07, 1.23, 0.105, 0.03, 0.37);
    box(board, 144, 0, -0.07, 0.92 + i * 3.36, 7.12, 0.16, 0.27);
  }
  box(ssd, 70, 0, 0, 0, 8, 0.12, 2.23, 0.05);
  for (let i = 0; i < 3; i++) box(ssd, 19, i * 2.13 - 2.17, 0.13, 0, 1.91, 0.17, 1.87, 0.05);
  for (let i = 0; i < 12; i++) box(ssd, 184, 3.7, 0.08, (i - 5.5) * 0.16, 0.6, 0.05, 0.1);
  drum(ssd, 193, -3.61, 0.07, 0, 0.23, 0.15);

  box(battery, 38, 0, 0, 0, 27.1, 0.57, 6.64, 0.11);
  print(battery, pack(), 26.75, 6.39, 0, 0.295, 0);
  for (const side of [-1, 1]) {
    box(shell, 26, side * 15.65, -0.12, 8.48, 2.97, 0.54, 5.83, 0.23);
    drum(shell, 73, side * 15.65, 0.16, 9.44, 1.07, 0.054);
    drum(shell, 19, side * 15.65, 0.19, 9.44, 0.89, 0.057);
  }

  for (const [part, geometries] of batches) {
    const geometry = mergeGeometries(geometries);
    part.add(new Mesh(geometry, enamel));
    for (const g of geometries) g.dispose();
  }
  return {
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
  };
}
