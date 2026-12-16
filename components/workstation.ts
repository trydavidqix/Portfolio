import {
  MathUtils,
  Vector3,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
  type PerspectiveCamera,
} from "three";
import { makeDesk, editor } from "./deskParts";
import { makeNitro } from "./nitroParts";
import { pose } from "./nitroMotion";
import { studioRoom, focusLens } from "./deskStudio";
import { route, type Stop } from "./deskTour";

const { clamp, smoothstep, lerp, radToDeg } = MathUtils;
type Point = [number, number, number];
// Width and height of the subject, view azimuth, elevation, local optical centre.
type Shot = [number, number, number, number, number, number, number];
type Take = { front: Point; parked: Point; start: Shot; end: Shot };
const takes: Record<Stop, Take> = {
  mic: {
    front: [-43, 27, 45],
    parked: [-77, 34, 13],
    start: [22, 31, 0.14, 0.16, 0, 2, 1],
    end: [34, 46, 0.12, 0.17, 2, 5.5, 2],
  },
  keys: {
    front: [-9, 15, 51],
    parked: [-8, 3, 33],
    start: [44, 30, -0.14, 0.84, 0, 1, 0],
    end: [49, 37, 0.19, 0.53, 0, 6, 0],
  },
  mouse: {
    front: [20, 16, 49],
    parked: [27, 5, 30],
    start: [16, 20, 0.28, 0.89, 0, 1, 0],
    end: [22, 26, -0.41, 0.49, 0, 5, 0],
  },
  pad: {
    front: [43, 18, 45],
    parked: [56, 4, 29],
    start: [24, 21, -0.27, 0.68, 0, 0, 1],
    end: [35, 28, 0.11, 0.47, 0, 2, 1],
  },
  consoleUnit: {
    front: [57, 14, 39],
    parked: [81, 32, -1],
    start: [44, 62, 0.07, 0.19, 0, 18, 0],
    end: [90, 80, -0.41, 0.22, 0, 16, 1],
  },
  second: {
    front: [27, 29, 39],
    parked: [28, 34, -3],
    start: [48, 36, -0.32, 0.08, 0, 0, 0],
    end: [80, 57, -0.73, 0.28, 4, 1, 8],
  },
  ring: {
    front: [5, 27, 42],
    parked: [6, 47, 3],
    start: [21, 33, 0.04, 0.11, 0, -6, 0],
    end: [27, 39, -0.52, 0.25, 1, -6, 3],
  },
  cam: {
    front: [-2, 37, 44],
    parked: [-10, 52, 5],
    start: [15, 11, -0.19, 0.15, 0, 0, 0],
    end: [22, 17, 0.51, 0.23, 0.1, 0.4, 3.8],
  },
  lg: {
    front: [-4, 56, 31],
    parked: [-19, 83, -11],
    start: [91, 62, 0.17, 0.09, 0, 0, 0],
    end: [134, 92, -0.75, 0.25, 3, 4, 9],
  },
  nitro: {
    front: [-15, 28, 47],
    parked: [-41, 27, -2],
    start: [55, 49, 0.18, 0.27, 0, 10, -4],
    end: [78, 91, -0.13, 0.09, 0, 9, 2],
  },
  table: {
    front: [0, -11, 0],
    parked: [0, -16, 0],
    start: [186, 114, 0.21, 0.1, 1, -32, 2],
    end: [216, 159, -0.1, 0.14, 0, -49, 0],
  },
};

// Wait for the local texture so the very first frame already shows the channel art.
export async function loadWorkstation() {
  const banner = await new TextureLoader().loadAsync("/images/capa-youtube.jpg");
  banner.colorSpace = SRGBColorSpace;
  banner.anisotropy = 4;
  // Frame the 1600 × 900 area around the title and artwork on the 2560 × 1440 cover.
  banner.repeat.set(1600 / 2560, 900 / 1440);
  banner.offset.set(580 / 2560, 270 / 1440);
  return (camera: PerspectiveCamera) => workstation(camera, banner);
}

function workstation(camera: PerspectiveCamera, banner: Texture) {
  const desk = makeDesk(banner),
    nitro = makeNitro(editor()),
    root = desk.root;
  const laptop = desk.notebook;
  laptop.position.set(-20.2, 1.22, -3);
  laptop.add(nitro.root);
  root.add(laptop);
  const items = { ...desk, nitro: laptop };
  const clips = route.map((id, i) => {
    const g = items[id],
      take = takes[id];
    const rest = g.position.clone();

    const front = new Vector3(...take.front),
      parked = new Vector3(...take.parked);
    return { i, id, g, rest, front, parked, take };
  });
  const room = studioRoom(root);
  const lens = focusLens();
  const aim = new Vector3(),
    axis = new Vector3();
  camera.near = 0.15;
  camera.far = 1350;
  let previous = -1;
  function select(index: number) {
    if (index === previous) return;
    if (previous >= 0) clips[previous].g.traverse((obj) => obj.layers.set(0));
    if (index >= 0) clips[index].g.traverse((obj) => obj.layers.set(1));
    previous = index;
  }

  return {
    root,
    render: lens.render,
    dispose() {
      lens.dispose();
    },
    update(t: number, x: number, y: number, w: number, h: number) {
      const aspect = w / h,
        wide = smoothstep(aspect, 0.83, 1.62);
      const time = t * route.length;
      const index = Math.min(route.length - 1, Math.floor(time));
      const phase = time - index;
      const last = index === route.length - 1;
      const finale = smoothstep(time, route.length - 0.34, route.length - 0.035);
      const landscape = aspect >= 1;
      for (const { g, rest, front, parked, id, i } of clips) {
        const p = time - i;
        const enter = smoothstep(p, i === 0 ? 0 : -0.055, 0.29);
        const leave = id === "table" ? finale : smoothstep(p, 0.8, 1.17);
        // Each part eases its own interval. Feed it a linear clock once in focus.
        const open = clamp((p - 0.275) / (id === "table" ? 0.415 : 0.545), 0, 1);
        desk.lifted.set(g, enter);
        desk.times.set(g, open);
        g.position.copy(rest).lerp(front, enter).lerp(parked, leave);
        if (id === "nitro") {
          pose(nitro, 0.27 + 0.73 * open, 0, 0, wide);
          const turn = smoothstep(p, 0.125, 0.51);
          nitro.root.rotation.x *= turn;
          nitro.root.rotation.y = lerp(0.13, nitro.root.rotation.y * 0.55, turn);
          nitro.root.rotation.z *= turn;
        }
      }
      desk.stand.position.x = -51 * smoothstep(time, 8.2, 8.9);
      desk.arm.rotation.z = 0.36 * smoothstep(time, 0.31, 0.8);
      desk.arm.position.x = -69 - 14 * smoothstep(time, 0.31, 0.87);
      desk.update(wide);
      room.ground.position.y = -73.25 - 65 * smoothstep(time, 9.9, 10.65);
      room.back.position.y = 63.9 - 32 * finale;
      room.back.scale.y = 1 + 0.39 * finale;

      // Travel between the two successive optical centres along a raised arc.
      // Keep the focus plane locked to a device while it opens.
      let height = 0,
        yaw = 0,
        pitch = 0;
      function frame(shot: Shot, { g, front }: (typeof clips)[number], influence: number, follow = 1) {
        const [width, hgt, a, b, u, v, z] = shot;
        axis
          .set(u, v, z)
          .applyQuaternion(g.quaternion)
          .addScaledVector(front, 1 - follow)
          .addScaledVector(g.position, follow);
        aim.lerp(axis, influence);
        const frameSize = Math.max(width / aspect, hgt * 1.08);
        // Interpolate the magnification ratio to avoid a sudden zoom on small objects.
        height = influence === 1 ? frameSize : height * (frameSize / height) ** influence;
        yaw = lerp(yaw, a, influence);
        pitch = lerp(pitch, b, influence);
      }
      const current = clips[index];
      const next = phase > 0.8 && !last;
      let focus = 0;
      if (index === 0 && phase < 0.3) {
        const mix = smoothstep(phase, 0, 0.3);
        aim.set(0, landscape ? 29 : 1, 0);
        height = landscape ? Math.max(166 / aspect, 113) : Math.max(156 / aspect, 246);
        pitch = landscape ? 0.202 : 0.268;
        yaw = landscape ? 0.09 : 0.4;
        frame(current.take.start, current, mix);
        focus = smoothstep(phase, 0.02, 0.3);
      } else if (phase < 0.3 || next) {
        const prior = clips[next ? index : index - 1],
          after = clips[next ? index + 1 : index];
        const p = next ? phase - 1 : phase;
        const mix = smoothstep(p, -0.2, 0.3);
        // Pan between the two staging points without chasing the parts back to the desk.
        frame(prior.take.end, prior, 1, 0.24);
        frame(after.take.start, after, mix, 0.24);
        const arch = 4 * mix * (1 - mix);
        height += arch * Math.max(12, prior.front.distanceTo(after.front) * 0.54);
        pitch += 0.035 * arch;
        focus = p < 0 ? 1 - smoothstep(p, -0.2, 0) : smoothstep(p, 0, 0.3);
      } else {
        const mix = smoothstep(phase, 0.3, last ? 0.69 : 0.8);
        frame(current.take.start, current, 1);
        frame(current.take.end, current, mix);
        focus = 1;
      }
      if (last) {
        aim.lerp(axis.set(0, -5, 0), finale);
        height = lerp(height, Math.max(306, 257 / aspect), finale);
        yaw = lerp(yaw, 0.16, finale);
        pitch = lerp(pitch, 0.105, finale);
        focus *= 1 - finale;
      }
      if (current.id === "nitro")
        height *= 1 + 0.115 * wide * Math.sin(Math.PI * smoothstep(phase, 0.3, 0.8));
      select(focus > 0.001 ? index : -1);
      lens.set(focus);
      yaw += x * 0.089;
      pitch += y * 0.046;
      const distance = height * 1.58 * Math.min(1, aspect);
      const cp = Math.cos(pitch);
      camera.position
        .set(cp * Math.sin(yaw), Math.sin(pitch), cp * Math.cos(yaw))
        .multiplyScalar(distance)
        .add(aim);
      camera.lookAt(aim);
      camera.aspect = aspect;
      camera.near = Math.max(0.12, distance * 0.06);
      camera.fov = radToDeg(2 * Math.atan(height / (2 * distance)));
      camera.updateProjectionMatrix();
      // Keep a little headroom beneath the fixed navigation.
      camera.projectionMatrix.elements[9] = 0.019 + 0.034 * smoothstep(time, 0, 0.3);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    },
  };
}
