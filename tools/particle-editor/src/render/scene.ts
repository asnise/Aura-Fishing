import type { Camera } from '../model.js';

/** gap = distance in front of the camera; clipped = closer than the near plane (not drawable). */
export type Point = { x: number; y: number; depth: number; scale: number; gap: number; clipped: boolean };
export type Projection = (x: number, y: number, z: number) => Point;
export type DrawItem = { depth: number; draw: () => void };

export const CAMERA_DISTANCE = 11;
export const NEAR = 0.25;
const TARGET_HEIGHT = 2.3;
const GRID_RADIUS = 2.6;

export function createProjection(width: number, height: number, camera: Camera, pan: readonly [number, number, number] = [0, 0, 0]): Projection {
  const cosYaw = Math.cos(camera.yaw);
  const sinYaw = Math.sin(camera.yaw);
  const cosPitch = Math.cos(camera.pitch);
  const sinPitch = Math.sin(camera.pitch);
  const perspective = (depth: number) => CAMERA_DISTANCE / Math.max(1, CAMERA_DISTANCE - depth);
  const vertical = (forward: number, up: number) => (forward * sinPitch - up * cosPitch)
    * perspective(forward * cosPitch + up * sinPitch);
  const head = Math.min(vertical(-.62, 2.38), vertical(.62, 2.38));
  const floor = Math.max(vertical(-GRID_RADIUS, -TARGET_HEIGHT), vertical(GRID_RADIUS, -TARGET_HEIGHT));
  const fittedScale = Math.min(width / 6.4, height * .88 / Math.max(3.5, floor - head));
  const center = (height - (head + floor) * fittedScale) / 2;
  return (wx, wy, wz) => {
    const x = wx - pan[0], y = wy - pan[1], z = wz - pan[2];
    const horizontal = x * cosYaw - z * sinYaw;
    const forward = x * sinYaw + z * cosYaw;
    const up = y - TARGET_HEIGHT;
    const depth = forward * cosPitch + up * sinPitch;
    // Zoom dollies the camera toward the target (distance = 11 / zoom) so perspective changes like a real camera.
    const gap = CAMERA_DISTANCE / camera.zoom - depth;
    const scale = fittedScale * CAMERA_DISTANCE / Math.max(NEAR, gap);
    return { x: width / 2 + horizontal * scale, y: center + (forward * sinPitch - up * cosPitch) * scale, depth, scale, gap, clipped: gap < NEAR };
  };
}

export function drawGrid(context: CanvasRenderingContext2D, project: Projection): void {
  context.beginPath();
  // Segments are clipped against the near plane so the floor stays correct when the camera is close.
  const line = (a: [number, number, number], b: [number, number, number]): void => {
    const pa = project(...a), pb = project(...b);
    if (pa.clipped && pb.clipped) return;
    const at = (t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    let from = pa, to = pb;
    if (pa.clipped) from = project(...at((NEAR - pa.gap) / (pb.gap - pa.gap)));
    else if (pb.clipped) to = project(...at((NEAR - pa.gap) / (pb.gap - pa.gap)));
    context.moveTo(from.x, from.y);
    context.lineTo(to.x, to.y);
  };
  for (let mark = -4; mark <= 4; mark++) {
    const offset = mark * GRID_RADIUS / 4;
    line([offset, 0, -GRID_RADIUS], [offset, 0, GRID_RADIUS]);
    line([-GRID_RADIUS, 0, offset], [GRID_RADIUS, 0, offset]);
  }
  context.strokeStyle = 'rgba(163, 207, 209, .17)';
  context.lineWidth = 1;
  context.stroke();
}

// Centers, dimensions, and shades of the existing Aura Fishing preview mannequin.
const mannequin = [
  [0, 4.2, 0, .83, .85, .78, 'head'],
  [0, 3.12, 0, 1.29, 1.18, .71, 'shirt'],
  [0, 2.37, 0, 1.2, .38, .66, 'pants'],
  [-.85, 2.85, 0, .35, 1.43, .47, 'shirt'],
  [.85, 2.85, 0, .35, 1.43, .47, 'shirt'],
  [-.32, 1.25, 0, .55, 1.94, .57, 'pants'],
  [.32, 1.25, 0, .55, 1.94, .57, 'pants'],
  [-.32, .15, .1, .56, .3, .77, 'boots'],
  [.32, .15, .1, .56, .3, .77, 'boots'],
] as const;

const materials = {
  head: ['#839194', '#6c7b80', '#a4acaf'],
  shirt: ['#425b69', '#344957', '#59717d'],
  pants: ['#293d4e', '#213344', '#3b5160'],
  boots: ['#293036', '#202930', '#3c474d'],
};

const faces = [
  [4, 5, 6, 7, 0],
  [1, 0, 3, 2, 0],
  [5, 1, 2, 6, 1],
  [0, 4, 7, 3, 1],
  [7, 6, 2, 3, 2],
  [0, 1, 5, 4, 1],
] as const;

export function addMannequin(context: CanvasRenderingContext2D, project: Projection, queue: DrawItem[], yaw = 0): void {
  const cosYaw = Math.cos(yaw * Math.PI / 180), sinYaw = Math.sin(yaw * Math.PI / 180);
  const spin = (x: number, y: number, z: number) => project(x * cosYaw - z * sinYaw, y, x * sinYaw + z * cosYaw);
  for (const [x, y, z, width, height, depth, material] of mannequin) {
    const left = x - width / 2, right = x + width / 2;
    const bottom = y - height / 2, top = y + height / 2;
    const back = z - depth / 2, front = z + depth / 2;
    const corners = [
      spin(left, bottom, back), spin(right, bottom, back),
      spin(right, top, back), spin(left, top, back),
      spin(left, bottom, front), spin(right, bottom, front),
      spin(right, top, front), spin(left, top, front),
    ];
    for (const [aIndex, bIndex, cIndex, dIndex, shade] of faces) {
      if ([aIndex, bIndex, cIndex, dIndex].some(index => corners[index].clipped)) continue;
      const a = corners[aIndex];
      const b = corners[bIndex];
      const c = corners[cIndex];
      const d = corners[dIndex];
      if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) >= 0) continue;
      queue.push({ depth: (a.depth + b.depth + c.depth + d.depth) / 4, draw() {
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.lineTo(c.x, c.y);
        context.lineTo(d.x, d.y);
        context.closePath();
        context.fillStyle = materials[material][shade];
        context.fill();
        context.strokeStyle = '#17242b';
        context.lineWidth = .8;
        context.stroke();
      } });
    }
  }
}
