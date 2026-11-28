import type { Camera, Layer, Project, Vec3 } from "../model.js";
import type { PreviewRenderer } from "../render/preview.js";
import { byId, clamp, keyName, pressed } from "./dom.js";

// Unity-style viewport: camera navigation, click selection and Move / Rotate / Scale gizmos.
// Everything works from the renderer's own projection, so picking and handles match the picture.

export type Tool = "view" | "move" | "rotate" | "scale";
type Mode = "none" | "orbit" | "pan" | "look" | "gizmo" | "pick";
type Pt = { x: number; y: number };
type Handle = "x" | "y" | "z" | "xy" | "xz" | "yz" | "free" | "ring" | "uniform";

export interface ViewportHost {
  renderer: PreviewRenderer;
  project: () => Project;
  layer: () => Layer | undefined;
  sceneCamera: () => Camera;
  select: (id: string | null) => void;
  edit: (change: (layer: Layer) => void) => void;
  invalidate: () => void;
  playhead: () => number;
  /** World position of every layer at the playhead (children follow their parents). */
  worldPositions: () => Map<string, Vec3>;
  togglePlaying: () => void;
}

const COLORS = { x: "#ef4444", y: "#22c55e", z: "#3b82f6", screen: "#e5e7eb", active: "#facc15" };
const AXES: Record<"x" | "y" | "z", Vec3> = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
const PLANES: Record<"xy" | "xz" | "yz", ["x" | "y" | "z", "x" | "y" | "z"]> = { xy: ["x", "y"], xz: ["x", "z"], yz: ["y", "z"] };
const LENGTH = 92; // gizmo arm length in screen pixels, constant at any zoom
const SNAP = { move: 0.5, rotate: 15, scale: 0.25 };
const TOOL_LABEL: Record<Tool, string> = { view: "View", move: "Move", rotate: "Rotate", scale: "Scale" };

export class Viewport {
  camera: Camera | undefined;
  pan: Vec3 = [0, 0, 0];
  tool: Tool = "move";
  snap = false;

  private readonly canvas = byId<HTMLCanvasElement>("preview");
  private readonly overlay = byId<HTMLCanvasElement>("gizmo");
  private readonly status = byId("viewport-status");
  private readonly context: CanvasRenderingContext2D;
  private mode: Mode = "none";
  private pointer: Pt = { x: 0, y: 0 };
  private down: Pt = { x: 0, y: 0 };
  private moved = false;
  private hover: Handle | null = null;
  private active: Handle | null = null;
  private tip = "";
  private sector: { angle: number; delta: number } | null = null;
  private drag: { start: Layer; origin: Pt; basis: Record<string, Pt>; a0: number; r0: number; axes: Vec3[]; grab: number[] } | null = null;
  private spaceAt = 0;
  private spaceUsed = false;
  private held = new Set<string>();
  private flySpeed = 1;
  private tween: { from: Vec3; to: Vec3; t: number } | null = null;
  private lastStep = 0;
  private fps = 60;
  private travel = 0;

  constructor(private readonly host: ViewportHost) {
    this.context = this.overlay.getContext("2d")!;
    const canvas = this.canvas;
    canvas.addEventListener("pointerdown", (event) => this.onDown(event));
    canvas.addEventListener("pointermove", (event) => this.onMove(event));
    canvas.addEventListener("pointerup", (event) => this.onUp(event));
    canvas.addEventListener("pointercancel", (event) => this.onUp(event));
    canvas.addEventListener("contextmenu", (event) => event.preventDefault());
    canvas.addEventListener("wheel", (event) => this.onWheel(event), { passive: false });
    window.addEventListener("keydown", (event) => this.onKey(event, true));
    window.addEventListener("keyup", (event) => this.onKey(event, false));
    window.addEventListener("blur", () => this.held.clear());
    document.addEventListener("pointerlockchange", () => {
      if (document.pointerLockElement !== canvas && (this.mode === "look" || this.mode === "pan" || this.mode === "orbit")) {
        this.mode = "none";
        this.held.clear();
        this.canvas.style.cursor = this.tool === "view" ? "grab" : "default";
      }
    });
    for (const tool of ["view", "move", "rotate", "scale"] as const) byId(`tool-${tool}`).addEventListener("click", () => this.setTool(tool));
    byId("snap-toggle").addEventListener("click", () => this.setSnap(!this.snap));
    byId("frame-selected").addEventListener("click", () => this.frame());
    byId("reset-camera").addEventListener("click", () => this.reset());
    this.setTool("move");
  }

  // ---- camera ----
  current(): Camera { return this.camera ?? this.host.sceneCamera(); }
  resetCamera(): void { this.camera = undefined; this.host.invalidate(); }
  reset(): void { this.camera = undefined; this.tweenTo([0, 0, 0]); }
  frame(): void {
    const layer = this.host.layer();
    this.tweenTo(layer ? [layer.position[0], layer.position[1] - 2.3, layer.position[2]] : [0, 0, 0]);
  }
  private tweenTo(to: Vec3): void { this.tween = { from: [...this.pan], to, t: 0 }; this.host.invalidate(); }

  setTool(tool: Tool): void {
    this.tool = tool;
    for (const id of ["view", "move", "rotate", "scale"] as const) pressed(byId(`tool-${id}`), id === tool);
    this.canvas.style.cursor = tool === "view" ? "grab" : "default";
    this.host.invalidate();
  }
  private setSnap(on: boolean): void { this.snap = on; pressed(byId("snap-toggle"), on); this.host.invalidate(); }

  /** Per-frame update: fly movement, smooth frame, fps. Returns true when the picture must be redrawn. */
  step(now: number): boolean {
    const dt = this.lastStep ? Math.min(0.1, (now - this.lastStep) / 1000) : 0;
    this.lastStep = now;
    if (dt > 0) this.fps += (Math.min(120, 1 / dt) - this.fps) * 0.1;
    let changed = false;
    if (this.tween) {
      this.tween.t = Math.min(1, this.tween.t + dt / 0.2);
      const k = this.tween.t * this.tween.t * (3 - 2 * this.tween.t);
      this.pan = this.tween.from.map((from, i) => from + (this.tween!.to[i] - from) * k) as Vec3;
      if (this.tween.t >= 1) this.tween = null;
      changed = true;
    }
    if (this.mode === "look" && dt > 0) {
      const { yaw } = this.current();
      const speed = 6 * this.flySpeed * (this.held.has("shift") ? 2.5 : 1) * dt;
      const ahead = (this.held.has("w") ? 1 : 0) - (this.held.has("s") ? 1 : 0);
      const side = (this.held.has("d") ? 1 : 0) - (this.held.has("a") ? 1 : 0);
      const rise = (this.held.has("e") ? 1 : 0) - (this.held.has("q") ? 1 : 0);
      if (ahead || side || rise) {
        this.pan = [
          this.pan[0] + (-Math.sin(yaw) * ahead + Math.cos(yaw) * side) * speed,
          this.pan[1] + rise * speed,
          this.pan[2] + (-Math.cos(yaw) * ahead - Math.sin(yaw) * side) * speed,
        ];
        changed = true;
      }
    }
    this.host.renderer.pan = this.pan;
    return changed;
  }

  // ---- geometry helpers ----
  private proj(x: number, y: number, z: number) { return this.host.renderer.lastProjection?.(x, y, z); }
  private screenOf(position: Vec3): Pt | null {
    const p = this.proj(...position);
    return p && !p.clipped ? { x: p.x, y: p.y } : null;
  }
  /** Screen pixels per world unit along each world axis, at the layer origin. */
  private basis(origin: Vec3): Record<"x" | "y" | "z", Pt> | null {
    const o = this.proj(...origin);
    if (!o) return null;
    const out = {} as Record<"x" | "y" | "z", Pt>;
    for (const key of ["x", "y", "z"] as const) {
      const a = AXES[key];
      const p = this.proj(origin[0] + a[0], origin[1] + a[1], origin[2] + a[2])!;
      out[key] = { x: p.x - o.x, y: p.y - o.y };
    }
    return out;
  }
  /** Constant-size arm vector in screen space for an axis. */
  private arm(origin: Vec3, key: "x" | "y" | "z"): { dir: Pt; world: number } | null {
    const basis = this.basis(origin);
    if (!basis) return null;
    const v = basis[key];
    const len = Math.hypot(v.x, v.y);
    if (len < 1e-4) return null;
    return { dir: { x: v.x / len, y: v.y / len }, world: LENGTH / len };
  }
  private local(event: MouseEvent): Pt {
    const box = this.canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  private handles(layer: Layer): { id: Handle; hit: (p: Pt) => number }[] {
    const o = this.screenOf(layer.position);
    if (!o || this.tool === "view") return [];
    const out: { id: Handle; hit: (p: Pt) => number }[] = [];
    const segment = (a: Pt, b: Pt, p: Pt): number => {
      const dx = b.x - a.x, dy = b.y - a.y;
      const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
    };
    const tip = (key: "x" | "y" | "z"): Pt | null => {
      const arm = this.arm(layer.position, key);
      return arm ? { x: o.x + arm.dir.x * LENGTH, y: o.y + arm.dir.y * LENGTH } : null;
    };
    if (this.tool === "rotate") {
      out.push({ id: "ring", hit: (p) => Math.abs(Math.hypot(p.x - o.x, p.y - o.y) - LENGTH * 0.85) - 4 });
      return out;
    }
    out.push({ id: this.tool === "scale" ? "uniform" : "free", hit: (p) => Math.hypot(p.x - o.x, p.y - o.y) - 9 });
    const axes = this.tool === "scale" ? (["x", "y"] as const) : (["x", "y", "z"] as const);
    if (this.tool === "move") {
      for (const plane of Object.keys(PLANES) as (keyof typeof PLANES)[]) {
        const [a, b] = PLANES[plane].map(tip) as (Pt | null)[];
        if (!a || !b) continue;
        const pa = { x: o.x + (a.x - o.x) * 0.3, y: o.y + (a.y - o.y) * 0.3 };
        const pb = { x: o.x + (b.x - o.x) * 0.3, y: o.y + (b.y - o.y) * 0.3 };
        const mid = { x: pa.x + pb.x - o.x, y: pa.y + pb.y - o.y };
        out.push({ id: plane, hit: (p) => (this.inQuad(p, [o, pa, mid, pb]) ? -1 : 99) });
      }
    }
    for (const key of axes) {
      const end = tip(key);
      if (end) out.push({ id: key, hit: (p) => segment(o, end, p) - 7 });
    }
    return out;
  }
  private inQuad(p: Pt, quad: Pt[]): boolean {
    let inside = false;
    for (let i = 0, j = quad.length - 1; i < quad.length; j = i++) {
      const a = quad[i], b = quad[j];
      if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  }
  private hitHandle(p: Pt): Handle | null {
    const layer = this.host.layer();
    if (!layer || !layer.visible) return null;
    let best: Handle | null = null, score = 0;
    for (const handle of this.handles(layer)) {
      const value = handle.hit(p);
      if (value <= 0 && (best === null || value < score)) { best = handle.id; score = value; }
    }
    return best;
  }

  // ---- pointer input ----
  private onDown(event: PointerEvent): void {
    this.canvas.focus({ preventScroll: true });
    const p = this.local(event);
    this.pointer = this.down = p;
    this.moved = false;
    this.travel = 0;
    try { this.canvas.setPointerCapture(event.pointerId); } catch { /* synthetic pointer (tests) */ }
    this.tween = null;
    if (event.button === 0 && !event.altKey && this.compassClick(event)) { this.mode = "none"; return; }
    if (event.button === 1) { event.preventDefault(); this.mode = "pan"; this.lockPointer(); }
    else if (event.button === 2) { this.mode = "look"; this.canvas.style.cursor = "none"; this.lockPointer(); }
    else if (event.button === 0) {
      if (event.altKey) { this.mode = "orbit"; this.lockPointer(); }
      else if (this.held.has(" ") || this.tool === "view") { this.mode = "pan"; this.spaceUsed = this.held.has(" "); this.canvas.style.cursor = "grabbing"; }
      else {
        const handle = this.hitHandle(p);
        if (handle) this.beginGizmo(handle, p);
        else this.mode = "pick";
      }
    }
  }

  private onMove(event: PointerEvent): void {
    const p = this.local(event);
    // Pointer lock keeps the real cursor still while looking / panning / orbiting: use raw movement.
    const locked = document.pointerLockElement === this.canvas;
    const dx = locked ? event.movementX : p.x - this.pointer.x, dy = locked ? event.movementY : p.y - this.pointer.y;
    if (locked) { this.travel += Math.hypot(dx, dy); if (this.travel > 3) this.moved = true; }
    else {
      this.pointer = p;
      if (Math.hypot(p.x - this.down.x, p.y - this.down.y) > 3) this.moved = true;
    }
    const camera = this.current();
    switch (this.mode) {
      case "orbit":
      case "pick":
        if (this.mode === "pick" && !this.moved) return;
        this.mode = "orbit"; // dragging empty space orbits, like Alt+LMB
        this.lockPointer();
        this.camera = { ...camera, yaw: camera.yaw - dx * 0.008, pitch: clamp(camera.pitch + dy * 0.008, 0.03, 1.45) };
        break;
      case "look":
        this.camera = { ...camera, yaw: camera.yaw - dx * 0.006, pitch: clamp(camera.pitch + dy * 0.006, 0.03, 1.45) };
        break;
      case "pan": {
        if (this.held.has(" ")) this.spaceUsed = true;
        const scale = this.proj(this.pan[0], this.pan[1] + 2.3, this.pan[2])?.scale ?? 40;
        const cp = Math.max(0.2, Math.cos(camera.pitch));
        this.pan = [
          this.pan[0] - (Math.cos(camera.yaw) * dx) / scale,
          this.pan[1] + dy / (scale * cp),
          this.pan[2] + (Math.sin(camera.yaw) * dx) / scale,
        ];
        break;
      }
      case "gizmo": this.dragGizmo(p, event); return;
      default:
        this.hover = this.hitHandle(p);
        if (this.tool !== "view") this.canvas.style.cursor = this.hover ? "pointer" : "default";
    }
    this.host.invalidate();
  }

  private onUp(event: PointerEvent): void {
    if (this.canvas.hasPointerCapture(event.pointerId)) this.canvas.releasePointerCapture(event.pointerId);
    if (this.mode === "pick" && !this.moved && event.button === 0) this.pick(this.local(event), event.ctrlKey || event.metaKey);
    if (this.mode === "gizmo") window.dispatchEvent(new Event("scrub-end"));
    this.unlockPointer();
    this.mode = "none";
    this.active = null;
    this.drag = null;
    this.sector = null;
    this.tip = "";
    this.canvas.style.cursor = this.tool === "view" ? "grab" : "default";
    this.host.invalidate();
  }

  private lockPointer(): void {
    if (document.pointerLockElement === this.canvas) return;
    try { void Promise.resolve(this.canvas.requestPointerLock()).catch(() => undefined); } catch { /* not allowed here (tests, no gesture): fall back to the normal cursor */ }
  }

  private unlockPointer(): void {
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
  }

  private onWheel(event: WheelEvent): void {
    event.preventDefault();
    if (this.mode === "look") {
      this.flySpeed = clamp(this.flySpeed * Math.exp(-event.deltaY * 0.0015), 0.1, 20);
      return;
    }
    const camera = this.current();
    const zoom = clamp(camera.zoom * Math.exp(-event.deltaY * 0.0015), 0.25, 5);
    // Zoom toward the cursor: shift the view target so the point under the cursor stays put.
    const target = this.proj(this.pan[0], this.pan[1] + 2.3, this.pan[2]);
    if (target && target.scale > 0) {
      const p = this.local(event);
      const k = 1 - camera.zoom / zoom;
      const sideways = ((p.x - target.x) / target.scale) * k;
      const lift = (-(p.y - target.y) / (target.scale * Math.max(0.2, Math.cos(camera.pitch)))) * k;
      this.pan = [this.pan[0] + Math.cos(camera.yaw) * sideways, this.pan[1] + lift, this.pan[2] - Math.sin(camera.yaw) * sideways];
    }
    this.camera = { ...camera, zoom };
    this.host.invalidate();
  }

  private pick(p: Pt, additive: boolean): void {
    void additive; // single selection for now: Ctrl+click behaves like click
    const positions = this.host.worldPositions();
    const near = this.host.project().layers
      .filter((layer) => layer.visible)
      .map((layer) => ({ layer, point: this.screenOf(positions.get(layer.id) ?? layer.position) }))
      .filter((item): item is { layer: Layer; point: Pt } => item.point !== null && Math.hypot(item.point.x - p.x, item.point.y - p.y) < 26)
      .sort((a, b) => Math.hypot(a.point.x - p.x, a.point.y - p.y) - Math.hypot(b.point.x - p.x, b.point.y - p.y));
    if (!near.length) { this.host.select(null); return; }
    const current = this.host.layer();
    const index = near.findIndex((item) => item.layer.id === current?.id);
    // Clicking again on stacked layers cycles through them.
    this.host.select(near[near.length > 1 && index >= 0 ? (index + 1) % near.length : 0].layer.id);
  }

  // ---- gizmo drag ----
  private beginGizmo(handle: Handle, p: Pt): void {
    const layer = this.host.layer();
    const o = layer && this.screenOf(layer.position);
    const basis = layer && this.basis(layer.position);
    if (!layer || !o || !basis) { this.mode = "pick"; return; }
    this.mode = "gizmo";
    this.active = handle;
    const axes = this.axesFor(handle);
    const grab = this.tool === "move" && axes.length ? this.solveOnAxes(layer.position, axes, p, axes.map(() => 0)) : [];
    this.drag = { start: structuredClone(layer), origin: o, basis, a0: Math.atan2(p.y - o.y, p.x - o.x), r0: Math.max(8, Math.hypot(p.x - o.x, p.y - o.y)), axes, grab };
    window.dispatchEvent(new Event("scrub-start")); // one undo step per drag
  }

  private dragGizmo(p: Pt, event: PointerEvent): void {
    const { drag, active } = this;
    if (!drag || !active) return;
    const snap = this.snap || event.ctrlKey;
    const d = { x: p.x - this.down.x, y: p.y - this.down.y };
    const start = drag.start;
    const round = (value: number, step: number) => (snap ? Math.round(value / step) * step : value);
    if (this.tool === "move") {
      const delta: Vec3 = [0, 0, 0];
      // Find the point on the handle's axis / plane under the cursor with the real projection (perspective-correct
      // at any zoom or angle), relative to where the handle was grabbed, so the object follows the cursor.
      const now = this.solveOnAxes(start.position, drag.axes, p, drag.grab);
      drag.axes.forEach((axis, i) => {
        const amount = now[i] - drag.grab[i];
        for (let k = 0; k < 3; k++) delta[k] += axis[k] * amount;
      });
      const next: Vec3 = [0, 1, 2].map((i) => start.position[i] + round(delta[i], SNAP.move)) as Vec3;
      this.tip = [0, 1, 2].filter((i) => delta[i] !== 0).map((i) => `Δ${"XYZ"[i]}: ${(next[i] - start.position[i] >= 0 ? "+" : "") + (next[i] - start.position[i]).toFixed(2)}`).join("  ");
      this.host.edit((layer) => { layer.position = next; });
    } else if (this.tool === "rotate") {
      let angle = Math.atan2(p.y - drag.origin.y, p.x - drag.origin.x) - drag.a0;
      angle = Math.atan2(Math.sin(angle), Math.cos(angle));
      let degrees = (angle * 180) / Math.PI;
      degrees = round(degrees, SNAP.rotate);
      this.sector = { angle: drag.a0, delta: (degrees * Math.PI) / 180 };
      this.tip = `ΔRot: ${degrees >= 0 ? "+" : ""}${degrees.toFixed(1)}°`;
      this.host.edit((layer) => { layer.rotation = start.rotation + degrees; });
    } else {
      let factorX = 1, factorY = 1;
      if (active === "uniform") factorX = factorY = round(Math.hypot(p.x - drag.origin.x, p.y - drag.origin.y) / drag.r0, SNAP.scale);
      else {
        const b = drag.basis[active as "x" | "y"];
        const len = Math.hypot(b.x, b.y) || 1;
        const f = round(1 + (d.x * b.x + d.y * b.y) / len / LENGTH, SNAP.scale);
        if (active === "x") factorX = f; else factorY = f;
      }
      factorX = Math.max(0.01, factorX); factorY = Math.max(0.01, factorY);
      this.tip = `Scale: ${factorX.toFixed(2)}x${active === "uniform" ? "" : active === "x" ? " (W)" : " (H)"}${factorY !== factorX ? ` ${factorY.toFixed(2)}x` : ""}`;
      this.host.edit((layer) => { layer.size = [clamp(start.size[0] * factorX, 0.001, 1000), clamp(start.size[1] * factorY, 0.001, 1000)]; });
    }
  }
  /** World directions a move handle slides along (1 axis, 2 for a plane, 2 for the screen-plane handle). */
  private axesFor(handle: Handle): Vec3[] {
    if (handle === "free") { const yaw = this.current().yaw; return [[Math.cos(yaw), 0, -Math.sin(yaw)], [0, 1, 0]]; }
    if (handle.length === 2) return PLANES[handle as keyof typeof PLANES].map((key) => AXES[key]);
    if (handle === "x" || handle === "y" || handle === "z") return [AXES[handle]];
    return [];
  }

  /**
   * Newton solve for c such that project(origin + sum(c[i] * axes[i])) lands on `target` (screen pixels).
   * Uses finite-difference Jacobians of the actual projection, so perspective never skews the drag.
   */
  private solveOnAxes(origin: Vec3, axes: Vec3[], target: Pt, guess: number[]): number[] {
    const at = (c: number[]) => {
      const world: Vec3 = [origin[0], origin[1], origin[2]];
      axes.forEach((axis, i) => { for (let k = 0; k < 3; k++) world[k] += axis[k] * c[i]; });
      const point = this.proj(...world);
      return point && !point.clipped ? point : null; // clipped = behind the near plane
    };
    let c = [...guess];
    for (let iteration = 0; iteration < 16; iteration++) {
      const here = at(c);
      if (!here) { c = c.map((v) => v * 0.5); continue; }
      const rx = here.x - target.x, ry = here.y - target.y;
      if (Math.hypot(rx, ry) < 0.2) break;
      const step = 0.01;
      const cols = axes.map((_, i) => {
        const probe = [...c]; probe[i] += step;
        const point = at(probe);
        return point ? { x: (point.x - here.x) / step, y: (point.y - here.y) / step } : { x: 0, y: 0 };
      });
      let change: number[];
      if (axes.length === 1) {
        const den = cols[0].x * cols[0].x + cols[0].y * cols[0].y;
        if (den < 1e-9) break;
        change = [(cols[0].x * rx + cols[0].y * ry) / den];
      } else {
        const det = cols[0].x * cols[1].y - cols[0].y * cols[1].x;
        if (Math.abs(det) < 1e-9) break;
        change = [(rx * cols[1].y - ry * cols[1].x) / det, (cols[0].x * ry - cols[0].y * rx) / det];
      }
      // Damp so one step never jumps far, and back off if the new point would be unprojectable.
      let scale = Math.min(1, 40 / Math.max(1e-9, Math.hypot(...change)));
      let next = c.map((v, i) => v - change[i] * scale);
      for (let tries = 0; tries < 6 && !at(next); tries++) { scale *= 0.5; next = c.map((v, i) => v - change[i] * scale); }
      c = next.map((v) => clamp(v, -500, 500));
    }
    return c;
  }

  private solve(a: Pt, b: Pt, d: Pt): [number, number] {
    const det = a.x * b.y - a.y * b.x;
    if (Math.abs(det) < 1e-6) return [0, 0];
    return [(d.x * b.y - d.y * b.x) / det, (a.x * d.y - a.y * d.x) / det];
  }

  // ---- keyboard ----
  private onKey(event: KeyboardEvent, down: boolean): void {
    const key = keyName(event);
    const target = event.target;
    const typing = target instanceof Element && target.closest("input, select, textarea, [contenteditable='true']");
    if (!down) {
      this.held.delete(key);
      if (key === " ") {
        if (!typing && performance.now() - this.spaceAt < 180 && !this.spaceUsed) this.host.togglePlaying();
        this.spaceUsed = false;
        this.canvas.style.cursor = this.tool === "view" ? "grab" : "default";
      }
      return;
    }
    if (typing || event.ctrlKey || event.metaKey || document.querySelector("dialog[open]")) return;
    if (key === " " && target instanceof HTMLButtonElement) return;
    if (this.mode === "look" && "wasdqe".includes(key)) { this.held.add(key); event.preventDefault(); return; }
    if (key === "shift") this.held.add(key);
    if (key === " ") {
      if (!event.repeat) { this.spaceAt = performance.now(); this.spaceUsed = false; }
      this.held.add(" ");
      event.preventDefault();
      return;
    }
    const tools: Record<string, Tool> = { q: "view", w: "move", e: "rotate", r: "scale" };
    if (!event.shiftKey && tools[key]) { this.setTool(tools[key]); event.preventDefault(); }
    else if (key === "f" && !event.shiftKey) { this.frame(); event.preventDefault(); }
    else if (key === "escape") this.host.select(null);
  }

  // ---- overlay ----
  draw(): void {
    const { overlay, context } = this;
    const width = this.canvas.clientWidth, height = this.canvas.clientHeight;
    const density = Math.min(window.devicePixelRatio || 1, 1.75);
    if (overlay.width !== Math.round(width * density) || overlay.height !== Math.round(height * density)) {
      overlay.width = Math.round(width * density);
      overlay.height = Math.round(height * density);
    }
    context.setTransform(density, 0, 0, density, 0, 0);
    context.clearRect(0, 0, width, height);
    const layer = this.host.layer();
    if (layer && layer.visible) {
      this.drawOutline(layer);
      this.drawGizmo(layer);
    }
    this.drawCompass(width);
    if (this.tip) this.drawTip();
    this.updateStatus(layer);
  }

  private drawOutline(layer: Layer): void {
    const c = this.context;
    const [x, y, z] = layer.position;
    const loop = (points: (Pt | null)[]) => {
      if (points.some((p) => p === null)) return;
      c.beginPath();
      points.forEach((p, i) => (i ? c.lineTo(p!.x, p!.y) : c.moveTo(p!.x, p!.y)));
      c.closePath();
      c.stroke();
    };
    c.save();
    c.strokeStyle = "#38bdf8";
    c.lineWidth = 1.5;
    c.setLineDash([5, 3]);
    const ring = (radius: number, plane: "ground" | "upright") => loop(Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2;
      return plane === "ground" ? this.screenOf([x + Math.cos(a) * radius, y, z + Math.sin(a) * radius]) : this.screenOf([x + Math.cos(a) * radius, y + Math.sin(a) * radius, z]);
    }));
    if (layer.kind === "emitter") ring(Math.max(layer.emitter.radius, 0.05), "ground");
    else if (layer.kind === "ribbon") ring(layer.ribbon.radius, layer.ribbon.plane);
    else if (layer.sprite.plane === "ground") {
      const hw = layer.size[0] / 2, hh = layer.size[1] / 2;
      loop([[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([a, b]) => this.screenOf([x + a, y, z + b])));
    } else {
      const o = this.proj(x, y, z);
      if (o) c.strokeRect(o.x - (layer.size[0] * o.scale) / 2, o.y - (layer.size[1] * o.scale) / 2, layer.size[0] * o.scale, layer.size[1] * o.scale);
    }
    c.restore();
  }

  private color(handle: Handle, base: string): string { return this.active === handle || (!this.active && this.hover === handle) ? COLORS.active : base; }
  private alpha(handle: Handle): number { return this.active && this.active !== handle && !(handle.length === 1 && this.active.length === 2 && this.active.includes(handle)) ? 0.25 : 1; }

  private drawGizmo(layer: Layer): void {
    const o = this.screenOf(layer.position);
    if (!o || this.tool === "view") return;
    const c = this.context;
    c.save();
    c.lineCap = "round";
    const tipOf = (key: "x" | "y" | "z"): Pt | null => {
      const arm = this.arm(layer.position, key);
      return arm ? { x: o.x + arm.dir.x * LENGTH, y: o.y + arm.dir.y * LENGTH } : null;
    };
    if (this.tool === "rotate") {
      const radius = LENGTH * 0.85;
      c.globalAlpha = this.alpha("ring");
      c.strokeStyle = this.color("ring", COLORS.y);
      c.lineWidth = 3;
      c.beginPath(); c.arc(o.x, o.y, radius, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = "rgba(229,231,235,.35)"; c.lineWidth = 1;
      c.beginPath(); c.arc(o.x, o.y, radius + 9, 0, Math.PI * 2); c.stroke();
      if (this.sector) {
        c.globalAlpha = 1;
        c.fillStyle = "rgba(250,204,21,.28)";
        c.beginPath(); c.moveTo(o.x, o.y);
        c.arc(o.x, o.y, radius, this.sector.angle, this.sector.angle + this.sector.delta, this.sector.delta < 0);
        c.closePath(); c.fill();
      }
    } else {
      if (this.tool === "move") {
        for (const plane of Object.keys(PLANES) as (keyof typeof PLANES)[]) {
          const [a, b] = PLANES[plane].map(tipOf) as (Pt | null)[];
          if (!a || !b) continue;
          const pa = { x: o.x + (a.x - o.x) * 0.3, y: o.y + (a.y - o.y) * 0.3 };
          const pb = { x: o.x + (b.x - o.x) * 0.3, y: o.y + (b.y - o.y) * 0.3 };
          c.globalAlpha = this.alpha(plane) * 0.55;
          c.fillStyle = this.color(plane, plane === "xz" ? COLORS.y : plane === "xy" ? COLORS.z : COLORS.x);
          c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(pa.x, pa.y); c.lineTo(pa.x + pb.x - o.x, pa.y + pb.y - o.y); c.lineTo(pb.x, pb.y); c.closePath(); c.fill();
        }
      }
      const axes = this.tool === "scale" ? (["x", "y"] as const) : (["x", "y", "z"] as const);
      for (const key of axes) {
        const end = tipOf(key);
        if (!end) continue;
        let stretch = 1;
        if (this.tool === "scale" && this.active === key && this.drag) {
          stretch = clamp(Math.hypot(this.pointer.x - o.x, this.pointer.y - o.y) / LENGTH, 0.2, 3);
        }
        const to = { x: o.x + (end.x - o.x) * stretch, y: o.y + (end.y - o.y) * stretch };
        c.globalAlpha = this.alpha(key);
        c.strokeStyle = c.fillStyle = this.color(key, COLORS[key]);
        c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(to.x, to.y); c.stroke();
        const angle = Math.atan2(to.y - o.y, to.x - o.x);
        if (this.tool === "move") {
          c.beginPath(); c.moveTo(to.x + Math.cos(angle) * 12, to.y + Math.sin(angle) * 12);
          c.lineTo(to.x + Math.cos(angle + 2.5) * 7, to.y + Math.sin(angle + 2.5) * 7);
          c.lineTo(to.x + Math.cos(angle - 2.5) * 7, to.y + Math.sin(angle - 2.5) * 7); c.closePath(); c.fill();
        } else c.fillRect(to.x - 5, to.y - 5, 10, 10);
      }
      const center = this.tool === "scale" ? "uniform" : "free";
      c.globalAlpha = this.alpha(center);
      c.fillStyle = this.color(center, COLORS.screen);
      if (this.tool === "scale") c.fillRect(o.x - 6, o.y - 6, 12, 12);
      else { c.beginPath(); c.arc(o.x, o.y, 6, 0, Math.PI * 2); c.fill(); }
    }
    c.restore();
  }

  private compass(width: number): { key: string; x: number; y: number; label: string; positive: boolean; yaw?: number; pitch: number }[] {
    const cx = width - 58, cy = 62;
    const camera = this.current();
    const horizontal = (a: Vec3) => a[0] * Math.cos(camera.yaw) - a[2] * Math.sin(camera.yaw);
    const forward = (a: Vec3) => a[0] * Math.sin(camera.yaw) + a[2] * Math.cos(camera.yaw);
    const out = [];
    for (const [key, axis, yaw, pitch] of [["x", AXES.x, 0, 0.03], ["y", AXES.y, camera.yaw, 1.45], ["z", AXES.z, -Math.PI / 2, 0.03]] as const) {
      for (const sign of [1, -1]) {
        const a = axis.map((v) => v * sign) as Vec3;
        const screenY = forward(a) * Math.sin(camera.pitch) - a[1] * Math.cos(camera.pitch);
        out.push({
          key, positive: sign > 0, label: sign > 0 ? key.toUpperCase() : "", pitch,
          x: cx + horizontal(a) * 30, y: cy + screenY * 30,
          yaw: key === "x" ? (sign > 0 ? 0 : Math.PI) : key === "z" ? (sign > 0 ? -Math.PI / 2 : Math.PI / 2) : yaw,
        });
      }
    }
    return out.map((item) => ({ ...item, pitch: item.key === "y" && !item.positive ? 0.03 : item.pitch }));
  }

  private drawCompass(width: number): void {
    const c = this.context;
    const cx = width - 58, cy = 62;
    c.save();
    c.fillStyle = "rgba(24,24,24,.7)";
    c.beginPath(); c.arc(cx, cy, 44, 0, Math.PI * 2); c.fill();
    c.font = "600 10px Segoe UI, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    for (const item of this.compass(width)) {
      const color = COLORS[item.key as "x" | "y" | "z"];
      if (item.positive) { c.strokeStyle = color; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(item.x, item.y); c.stroke(); }
      c.fillStyle = item.positive ? color : "rgba(139,139,139,.55)";
      c.beginPath(); c.arc(item.x, item.y, item.positive ? 8 : 5, 0, Math.PI * 2); c.fill();
      if (item.positive) { c.fillStyle = "#111"; c.fillText(item.label, item.x, item.y + 0.5); }
    }
    c.restore();
  }

  private drawTip(): void {
    const c = this.context;
    c.save();
    c.font = "11px Consolas, monospace";
    const width = c.measureText(this.tip).width + 14;
    const x = this.pointer.x + 16, y = this.pointer.y + 16;
    c.fillStyle = "rgba(24,24,24,.94)"; c.strokeStyle = "#3c3c3c";
    c.fillRect(x, y, width, 20); c.strokeRect(x + 0.5, y + 0.5, width - 1, 19);
    c.fillStyle = "#f3f3f3"; c.textBaseline = "middle"; c.fillText(this.tip, x + 7, y + 10.5);
    c.restore();
  }

  /** Click on a compass axis to snap the camera to that view. */
  compassClick(event: MouseEvent): boolean {
    const p = this.local(event);
    const hit = this.compass(this.canvas.clientWidth).find((item) => Math.hypot(item.x - p.x, item.y - p.y) < 9);
    if (!hit) return false;
    this.camera = { ...this.current(), yaw: hit.yaw ?? this.current().yaw, pitch: hit.pitch };
    this.host.invalidate();
    return true;
  }

  private updateStatus(layer: Layer | undefined): void {
    const where = layer ? `${layer.name}  (${layer.position.map((v) => v.toFixed(2)).join(", ")})` : "No selection";
    this.status.textContent = `${TOOL_LABEL[this.tool]} | Snap ${this.snap ? "on" : "off"} | ${where} | t ${this.host.playhead().toFixed(2)}s | ${Math.round(this.fps)} FPS`;
  }
}
