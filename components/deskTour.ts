// The camera visits these devices in order, then retraces the same path.
export const route = [
  "mic",
  "keys",
  "mouse",
  "pad",
  "consoleUnit",
  "second",
  "ring",
  "cam",
  "lg",
  "nitro",
  "table",
] as const;
export type Stop = (typeof route)[number];

// Both native geometry and the prerendered frames use the same normalized pose.
export function deskPose(scroll: number) {
  return 2 * Math.min(scroll, 1 - scroll);
}

// The header contracts as the camera settles on a device and relaxes in transit.
export function menuCompression(pose: number) {
  const time = pose * route.length;
  const edge = Math.min(1, Math.min(time, route.length - time) / 0.39);
  const focus = Math.sin(Math.PI * time) ** 2;
  return edge * edge * (3 - 2 * edge) * (0.62 + 0.38 * focus);
}
