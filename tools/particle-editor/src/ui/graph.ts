import { clampProp, evalTrack, inSlope, normalizeTracks, outSlope, propertyInfo, refString, resolveRefs, upsertKey } from "../anim.js";
import type { Key, KeyMode, Track } from "../anim.js";
import type { Layer, Project } from "../model.js";
import { beginKeyDrag, config, snapTime, snapValue } from "./animstate.js";
import type { AnimHost } from "./animstate.js";
import { byId, clamp, element, keyName, pressed } from "./dom.js";

const LEFT = 48, TOP = 22, RIGHT = 8, BOTTOM = 8, HANDLE_PX = 46;
type Hit = { kind: "key"; ref: string; layerId: string; track: Track; key: Key } | { kind: "handle"; ref: string; side: "in" | "out"; layerId: string; track: Track; key: Key };

function niceStep(range: number, target: number): number {
  const rough = range / Math.max(1, target);
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 5, 10].map((value) => value * magnitude).find((value) => value >= rough) ?? rough;
}

// Curve editor: draws the selected layer's property curves, key / tangent dragging, snapping and guidelines.
export class Graph {
  private readonly canvas = byId<HTMLCanvasElement>("graph-canvas");
  private readonly list = byId("graph-tracks");
  private readonly context = this.canvas.getContext("2d")!;
  private readonly hidden = new Set<string>();
  private view = { t0: 0, t1: 1, v0: -1, v1: 1 };
  private project: Project | null = null;
  private layerId: string | null = null;
  private fittedFor = "";
  private guides: { t: number | null; v: number | null } = { t: null, v: null };
  private box: { x0: number; y0: number; x1: number; y1: number } | null = null;
  private readout: { x: number; y: number; text: string } | null = null;
  private time = 0;
  private visible = false;

  constructor(private readonly host: AnimHost) {
    const canvas = this.canvas;
    canvas.addEventListener("pointerdown", (event) => this.onDown(event));
    canvas.addEventListener("dblclick", (event) => this.onDouble(event));
    canvas.addEventListener("contextmenu", (event) => event.preventDefault());
    canvas.addEventListener("wheel", (event) => this.onWheel(event), { passive: false });
    canvas.addEventListener("pointermove", (event) => this.onHover(event));
    canvas.addEventListener("keydown", (event) => { if (keyName(event) === "f") { this.fit(); event.preventDefault(); } });
    new ResizeObserver(() => this.draw()).observe(canvas);
    for (const mode of ["auto", "linear", "step", "free"] as const) byId(`gm-${mode}`).addEventListener("click", () => host.setMode(mode));
    byId("gm-broken").addEventListener("click", () => this.toggleBroken());
    byId("graph-fit").addEventListener("click", () => this.fit());
    const step = byId<HTMLSelectElement>("snap-value");
    step.addEventListener("change", () => { config.valueStep = Number(step.value); });
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
    if (visible) { this.fittedFor = ""; this.update(this.project ?? this.host.project(), this.host.layerId()); }
  }

  update(project: Project, layerId: string | null): void {
    this.project = project;
    this.layerId = layerId;
    if (!this.visible) return;
    this.buildList();
    const layer = this.layer();
    const signature = `${layerId}|${layer?.tracks.map((track) => track.property).join(",")}`;
    if (signature !== this.fittedFor) { this.fittedFor = signature; this.fit(false); }
    this.draw();
  }

  updateTime(time: number): void {
    this.time = time;
    if (this.visible) this.draw();
  }

  private layer(): Layer | undefined { return this.project?.layers.find((layer) => layer.id === this.layerId); }
  private shown(layer: Layer): Track[] { return layer.tracks.filter((track) => !this.hidden.has(`${layer.id}:${track.property}`)); }

  private buildList(): void {
    const layer = this.layer();
    const rows = (layer?.tracks ?? []).map((track) => {
      const info = propertyInfo(track.property);
      const id = `${layer!.id}:${track.property}`;
      const row = element("label", "graph-track");
      const box = element("input");
      box.type = "checkbox";
      box.checked = !this.hidden.has(id);
      box.addEventListener("change", () => { if (box.checked) this.hidden.delete(id); else this.hidden.delete(id) || this.hidden.add(id); if (!box.checked) this.hidden.add(id); this.draw(); });
      const chip = element("span", "curve-chip");
      chip.style.background = info?.color ?? "#999";
      const name = element("span", "sub-name", info?.label ?? track.property);
      name.title = "Click to select this track's keys";
      name.addEventListener("click", (event) => {
        event.preventDefault();
        this.host.setSelection(new Set(track.keys.map((key) => refString({ layerId: layer!.id, property: track.property, keyId: key.id }))));
      });
      row.append(box, chip, name);
      return row;
    });
    this.list.replaceChildren(...(rows.length ? rows : [element("p", "graph-empty", layer ? "No animated properties. Use the diamond next to a property, or Add key." : "Select a layer.")]));
  }

  fit(redraw = true): void {
    const layer = this.layer();
    const duration = this.project?.duration ?? 1;
    let lo = Infinity, hi = -Infinity;
    for (const track of layer ? this.shown(layer) : []) {
      for (const key of track.keys) { lo = Math.min(lo, key.value); hi = Math.max(hi, key.value); }
    }
    if (!Number.isFinite(lo)) { lo = 0; hi = 1; }
    if (hi - lo < 1e-6) { lo -= 0.5; hi += 0.5; }
    const pad = (hi - lo) * 0.15;
    this.view = { t0: 0, t1: Math.max(0.1, duration), v0: lo - pad, v1: hi + pad };
    if (redraw) this.draw();
  }

  // ---- coordinates ----
  private size(): { w: number; h: number } { return { w: this.canvas.clientWidth, h: this.canvas.clientHeight }; }
  private x(t: number): number { const { w } = this.size(); return LEFT + ((t - this.view.t0) / (this.view.t1 - this.view.t0)) * (w - LEFT - RIGHT); }
  private y(v: number): number { const { h } = this.size(); return TOP + (1 - (v - this.view.v0) / (this.view.v1 - this.view.v0)) * (h - TOP - BOTTOM); }
  private t(x: number): number { const { w } = this.size(); return this.view.t0 + ((x - LEFT) / (w - LEFT - RIGHT)) * (this.view.t1 - this.view.t0); }
  private v(y: number): number { const { h } = this.size(); return this.view.v0 + (1 - (y - TOP) / (h - TOP - BOTTOM)) * (this.view.v1 - this.view.v0); }
  private local(event: MouseEvent): { x: number; y: number } {
    const box = this.canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }
  private secondsPerPixel(): number { const { w } = this.size(); return (this.view.t1 - this.view.t0) / Math.max(1, w - LEFT - RIGHT); }
  private valuesPerPixel(): number { const { h } = this.size(); return (this.view.v1 - this.view.v0) / Math.max(1, h - TOP - BOTTOM); }

  // ---- drawing ----
  draw(): void {
    if (!this.visible) return;
    const { w, h } = this.size();
    if (!w || !h) return;
    const density = Math.min(window.devicePixelRatio || 1, 1.75);
    if (this.canvas.width !== Math.round(w * density) || this.canvas.height !== Math.round(h * density)) {
      this.canvas.width = Math.round(w * density);
      this.canvas.height = Math.round(h * density);
    }
    const c = this.context;
    c.setTransform(density, 0, 0, density, 0, 0);
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#141414";
    c.fillRect(0, 0, w, h);
    this.drawGrid(c, w, h);
    const layer = this.layer();
    if (layer) {
      const selection = this.host.selection();
      c.save();
      c.beginPath(); c.rect(LEFT, TOP, w - LEFT - RIGHT, h - TOP - BOTTOM); c.clip();
      for (const track of this.shown(layer)) this.drawCurve(c, track, w);
      for (const track of this.shown(layer)) this.drawKeys(c, layer, track, selection);
      c.restore();
    }
    // playhead
    const px = this.x(this.time);
    c.strokeStyle = "#e5484d"; c.lineWidth = 1;
    c.beginPath(); c.moveTo(px, TOP); c.lineTo(px, h); c.stroke();
    c.fillStyle = "#e5484d"; c.beginPath(); c.moveTo(px - 5, TOP - 8); c.lineTo(px + 5, TOP - 8); c.lineTo(px, TOP - 1); c.fill();
    // snap guidelines
    c.strokeStyle = "#facc15"; c.setLineDash([4, 3]);
    if (this.guides.t !== null) { c.beginPath(); c.moveTo(this.x(this.guides.t), TOP); c.lineTo(this.x(this.guides.t), h); c.stroke(); }
    if (this.guides.v !== null) { c.beginPath(); c.moveTo(LEFT, this.y(this.guides.v)); c.lineTo(w, this.y(this.guides.v)); c.stroke(); }
    c.setLineDash([]);
    if (this.box) {
      const { x0, y0, x1, y1 } = this.box;
      c.fillStyle = "rgba(149,121,247,.16)"; c.strokeStyle = "#9579f7"; c.setLineDash([3, 2]);
      c.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
      c.strokeRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
      c.setLineDash([]);
    }
    if (this.readout) {
      c.font = "11px Consolas, monospace";
      const width = c.measureText(this.readout.text).width + 12;
      const rx = Math.min(this.readout.x + 12, w - width - 4), ry = Math.max(TOP + 2, this.readout.y - 24);
      c.fillStyle = "rgba(24,24,24,.95)"; c.fillRect(rx, ry, width, 18);
      c.strokeStyle = "#3c3c3c"; c.strokeRect(rx + 0.5, ry + 0.5, width - 1, 17);
      c.fillStyle = "#f3f3f3"; c.textBaseline = "middle"; c.fillText(this.readout.text, rx + 6, ry + 9.5);
    }
  }

  private drawGrid(c: CanvasRenderingContext2D, w: number, h: number): void {
    c.font = "10px Segoe UI, sans-serif";
    const timeStep = niceStep(this.view.t1 - this.view.t0, (w - LEFT) / 80);
    c.textBaseline = "top"; c.textAlign = "left";
    for (let t = Math.ceil(this.view.t0 / timeStep) * timeStep; t <= this.view.t1 + 1e-9; t += timeStep) {
      const x = this.x(t);
      c.strokeStyle = "#252525"; c.beginPath(); c.moveTo(x, TOP); c.lineTo(x, h); c.stroke();
      c.fillStyle = "#8b8b8b"; c.fillText(`${Number(t.toFixed(3))}s`, x + 3, 5);
    }
    const valueStep = niceStep(this.view.v1 - this.view.v0, (h - TOP) / 36);
    c.textAlign = "right"; c.textBaseline = "middle";
    for (let v = Math.ceil(this.view.v0 / valueStep) * valueStep; v <= this.view.v1 + 1e-9; v += valueStep) {
      const y = this.y(v);
      c.strokeStyle = Math.abs(v) < valueStep / 2 ? "#4a4a4a" : "#252525";
      c.lineWidth = Math.abs(v) < valueStep / 2 ? 1.5 : 1;
      c.beginPath(); c.moveTo(LEFT, y); c.lineTo(w, y); c.stroke();
      c.lineWidth = 1;
      c.fillStyle = "#8b8b8b"; c.fillText(String(Number(v.toFixed(4))), LEFT - 5, y);
    }
    // limits of the visible properties (for example opacity 0..1)
    const layer = this.layer();
    if (layer) {
      c.strokeStyle = "rgba(201,59,75,.5)"; c.setLineDash([2, 3]);
      const limits = new Set<number>();
      for (const track of this.shown(layer)) { const info = propertyInfo(track.property); if (info) { limits.add(info.min); limits.add(info.max); } }
      for (const limit of limits) {
        if (Math.abs(limit) > 1000 || limit < this.view.v0 || limit > this.view.v1) continue;
        c.beginPath(); c.moveTo(LEFT, this.y(limit)); c.lineTo(w, this.y(limit)); c.stroke();
      }
      c.setLineDash([]);
    }
    c.textAlign = "left";
    c.strokeStyle = "#2e2e2e"; c.strokeRect(LEFT + 0.5, TOP + 0.5, w - LEFT - RIGHT - 1, h - TOP - BOTTOM - 1);
  }

  private drawCurve(c: CanvasRenderingContext2D, track: Track, w: number): void {
    const info = propertyInfo(track.property);
    c.strokeStyle = info?.color ?? "#999"; c.lineWidth = 2;
    const keys = track.keys;
    if (!keys.length) return;
    c.beginPath();
    c.moveTo(LEFT, this.y(keys[0].value));
    c.lineTo(this.x(keys[0].time), this.y(keys[0].value));
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (a.mode === "step") { c.lineTo(this.x(b.time), this.y(a.value)); c.lineTo(this.x(b.time), this.y(b.value)); continue; }
      const steps = Math.max(2, Math.ceil((this.x(b.time) - this.x(a.time)) / 3));
      for (let s = 1; s <= steps; s++) {
        const time = a.time + ((b.time - a.time) * s) / steps;
        c.lineTo(this.x(time), this.y(clampProp(track.property, evalTrack(track, time))));
      }
    }
    c.lineTo(w, this.y(keys[keys.length - 1].value));
    c.stroke();
    c.lineWidth = 1;
  }

  private drawKeys(c: CanvasRenderingContext2D, layer: Layer, track: Track, selection: ReadonlySet<string>): void {
    const info = propertyInfo(track.property);
    track.keys.forEach((key, index) => {
      const ref = refString({ layerId: layer.id, property: track.property, keyId: key.id });
      const x = this.x(key.time), y = this.y(key.value);
      const chosen = selection.has(ref);
      if (chosen && key.mode === "free") {
        const dt = HANDLE_PX * this.secondsPerPixel();
        for (const side of ["in", "out"] as const) {
          const slope = side === "out" ? outSlope(track.keys, index) : inSlope(track.keys, index);
          const hx = x + (side === "out" ? HANDLE_PX : -HANDLE_PX), hy = this.y(key.value + (side === "out" ? slope * dt : -slope * dt));
          c.strokeStyle = "rgba(223,212,255,.7)"; c.beginPath(); c.moveTo(x, y); c.lineTo(hx, hy); c.stroke();
          c.fillStyle = "#dfd4ff"; c.beginPath(); c.arc(hx, hy, 4, 0, Math.PI * 2); c.fill();
        }
      }
      c.save();
      c.translate(x, y);
      c.fillStyle = chosen ? "#ffffff" : info?.color ?? "#999";
      c.strokeStyle = chosen ? "#9579f7" : "#111";
      c.lineWidth = 1.5;
      if (key.mode === "step") { c.fillRect(-4.5, -4.5, 9, 9); c.strokeRect(-4.5, -4.5, 9, 9); }
      else { c.rotate(Math.PI / 4); c.fillRect(-4.5, -4.5, 9, 9); c.strokeRect(-4.5, -4.5, 9, 9); }
      c.restore();
    });
  }

  // ---- hit testing ----
  private hit(p: { x: number; y: number }): Hit | null {
    const layer = this.layer();
    if (!layer) return null;
    const selection = this.host.selection();
    let best: Hit | null = null, bestDistance = 9;
    for (const track of this.shown(layer)) {
      track.keys.forEach((key, index) => {
        const ref = refString({ layerId: layer.id, property: track.property, keyId: key.id });
        const kx = this.x(key.time), ky = this.y(key.value);
        if (selection.has(ref) && key.mode === "free") {
          const dt = HANDLE_PX * this.secondsPerPixel();
          for (const side of ["in", "out"] as const) {
            const slope = side === "out" ? outSlope(track.keys, index) : inSlope(track.keys, index);
            const d = Math.hypot(p.x - (kx + (side === "out" ? HANDLE_PX : -HANDLE_PX)), p.y - this.y(key.value + (side === "out" ? slope * dt : -slope * dt)));
            if (d < bestDistance) { bestDistance = d; best = { kind: "handle", ref, side, layerId: layer.id, track, key }; }
          }
        }
        const d = Math.hypot(p.x - kx, p.y - ky);
        if (d < bestDistance) { bestDistance = d; best = { kind: "key", ref, layerId: layer.id, track, key }; }
      });
    }
    return best;
  }

  private onHover(event: PointerEvent): void {
    if (event.buttons) return;
    const p = this.local(event);
    const hit = this.hit(p);
    this.canvas.style.cursor = hit ? "pointer" : "crosshair";
    const next = hit && hit.kind === "key" ? { x: p.x, y: p.y, text: `t ${hit.key.time.toFixed(3)}  v ${Number(hit.key.value.toFixed(4))}` } : null;
    if (JSON.stringify(next) !== JSON.stringify(this.readout)) { this.readout = next; this.draw(); }
  }

  // ---- interaction ----
  private onDown(event: PointerEvent): void {
    this.canvas.focus({ preventScroll: true });
    const p = this.local(event);
    if (event.button === 1) { event.preventDefault(); this.startPan(event); return; }
    if (event.button !== 0) return;
    if (p.y < TOP) { this.startScrub(event); return; }
    const hit = this.hit(p);
    if (hit?.kind === "handle") { this.startTangent(event, hit); return; }
    if (hit?.kind === "key") { this.startKeyDrag(event, hit); return; }
    this.startBox(event);
  }

  private startScrub(event: PointerEvent): void {
    const seek = (e: PointerEvent): void => this.host.seek(clamp(this.t(this.local(e).x), 0, this.project?.duration ?? 1));
    seek(event);
    const stop = (): void => { window.removeEventListener("pointermove", seek); window.removeEventListener("pointerup", stop); };
    window.addEventListener("pointermove", seek);
    window.addEventListener("pointerup", stop);
  }

  private startPan(event: PointerEvent): void {
    const start = { x: event.clientX, y: event.clientY, view: { ...this.view } };
    const move = (e: PointerEvent): void => {
      const dt = (e.clientX - start.x) * this.secondsPerPixel(), dv = (e.clientY - start.y) * this.valuesPerPixel();
      this.view = { t0: start.view.t0 - dt, t1: start.view.t1 - dt, v0: start.view.v0 + dv, v1: start.view.v1 + dv };
      this.draw();
    };
    const stop = (): void => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  }

  private onWheel(event: WheelEvent): void {
    event.preventDefault();
    const p = this.local(event);
    const factor = Math.exp(event.deltaY * 0.0015);
    if (event.ctrlKey) {
      const v = this.v(p.y);
      this.view.v0 = v - (v - this.view.v0) * factor; this.view.v1 = v + (this.view.v1 - v) * factor;
    } else {
      const t = this.t(p.x);
      this.view.t0 = t - (t - this.view.t0) * factor; this.view.t1 = t + (this.view.t1 - t) * factor;
    }
    this.draw();
  }

  private startKeyDrag(event: PointerEvent, hit: Extract<Hit, { kind: "key" }>): void {
    event.preventDefault();
    const additive = event.ctrlKey || event.metaKey;
    let selection = new Set(this.host.selection());
    if (additive) { if (!selection.delete(hit.ref)) selection.add(hit.ref); }
    else if (event.shiftKey) selection.add(hit.ref);
    else if (!selection.has(hit.ref)) selection = new Set([hit.ref]);
    this.host.setSelection(selection);
    const start = new Map<string, { time: number; value: number }>();
    for (const { layer, track, key } of resolveRefs(this.host.project().layers, selection)) start.set(refString({ layerId: layer.id, property: track.property, keyId: key.id }), { time: key.time, value: key.value });
    const anchor = start.get(hit.ref);
    if (!anchor) return;
    const origin = this.local(event);
    let drag: ReturnType<typeof beginKeyDrag> | null = null;
    let moved = false, axis: "x" | "y" | null = null;
    const move = (e: PointerEvent): void => {
      const p = this.local(e);
      if (!moved && Math.hypot(p.x - origin.x, p.y - origin.y) < 3) return;
      moved = true;
      drag ??= beginKeyDrag(this.host);
      let dx = p.x - origin.x, dy = p.y - origin.y;
      if (e.shiftKey) { axis ??= Math.abs(dx) >= Math.abs(dy) ? "x" : "y"; if (axis === "x") dy = 0; else dx = 0; } else axis = null;
      const snapped = snapTime(this.host, anchor.time + dx * this.secondsPerPixel(), this.secondsPerPixel(), selection);
      let value = snapValue(anchor.value - dy * this.valuesPerPixel());
      let guideV: number | null = null;
      if (Math.abs(value) < 6 * this.valuesPerPixel() && dy !== 0) { value = 0; guideV = 0; }
      const dt = dx === 0 ? 0 : Math.max(snapped.time - anchor.time, -Math.min(...[...start.values()].map((s) => s.time)));
      const dv = dy === 0 ? 0 : value - anchor.value;
      this.guides = { t: dx === 0 ? null : snapped.guide, v: guideV };
      drag.update((layers) => {
        for (const { layer, track, key } of resolveRefs(layers, selection)) {
          const s = start.get(refString({ layerId: layer.id, property: track.property, keyId: key.id }));
          if (!s) continue;
          key.time = Math.max(0, s.time + dt);
          key.value = clampProp(track.property, s.value + dv);
        }
        for (const layer of layers) normalizeTracks(layer, selection);
      });
      this.readout = { x: p.x, y: p.y, text: `t ${(anchor.time + dt).toFixed(3)}  v ${Number(clampProp(hit.track.property, anchor.value + dv).toFixed(4))}` };
      this.draw();
    };
    const stop = (): void => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      drag?.end();
      this.guides = { t: null, v: null };
      this.readout = null;
      if (!moved && !additive && !event.shiftKey && selection.size > 1) this.host.setSelection(new Set([hit.ref]));
      this.draw();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  }

  private startTangent(event: PointerEvent, hit: Extract<Hit, { kind: "handle" }>): void {
    event.preventDefault();
    const drag = beginKeyDrag(this.host);
    const { key: original, side } = hit;
    const move = (e: PointerEvent): void => {
      const p = this.local(e);
      const mouseT = this.t(p.x), mouseV = this.v(p.y);
      const dt = Math.max(0.01, side === "out" ? mouseT - original.time : original.time - mouseT);
      const dv = side === "out" ? mouseV - original.value : original.value - mouseV;
      const slope = clamp(dv / dt, -1e6, 1e6);
      drag.update((layers) => {
        const layer = layers.find((item) => item.id === hit.layerId);
        const key = layer?.tracks.find((track) => track.property === hit.track.property)?.keys.find((item) => item.id === original.id);
        if (!key) return;
        if (side === "out") key.outSlope = slope; else key.inSlope = slope;
        if (!key.broken || e.altKey === false && !key.broken) { key.inSlope = key.outSlope = slope; }
      });
      this.readout = { x: p.x, y: p.y, text: `slope ${slope.toFixed(3)}` };
      this.draw();
    };
    const stop = (): void => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); drag.end(); this.readout = null; this.draw(); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  }

  private startBox(event: PointerEvent): void {
    event.preventDefault();
    const origin = this.local(event);
    const initial = event.ctrlKey || event.metaKey ? new Set(this.host.selection()) : new Set<string>();
    let moved = false;
    const move = (e: PointerEvent): void => {
      const p = this.local(e);
      if (!moved && Math.hypot(p.x - origin.x, p.y - origin.y) < 4) return;
      moved = true;
      this.box = { x0: origin.x, y0: origin.y, x1: p.x, y1: p.y };
      const hit = new Set(initial);
      const layer = this.layer();
      for (const track of layer ? this.shown(layer) : []) {
        for (const key of track.keys) {
          const kx = this.x(key.time), ky = this.y(key.value);
          if (kx >= Math.min(origin.x, p.x) && kx <= Math.max(origin.x, p.x) && ky >= Math.min(origin.y, p.y) && ky <= Math.max(origin.y, p.y)) {
            hit.add(refString({ layerId: layer!.id, property: track.property, keyId: key.id }));
          }
        }
      }
      this.host.setSelection(hit);
      this.draw();
    };
    const stop = (e: PointerEvent): void => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      this.box = null;
      if (!moved) {
        if (!initial.size) this.host.setSelection(new Set());
        this.host.seek(clamp(this.t(this.local(e).x), 0, this.project?.duration ?? 1));
      }
      this.draw();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  }

  /** Double-click near a curve adds a key on it. */
  private onDouble(event: MouseEvent): void {
    const p = this.local(event);
    const layer = this.layer();
    if (!layer || p.y < TOP || this.hit(p)) return;
    let best: { track: Track; distance: number } | null = null;
    for (const track of this.shown(layer)) {
      const distance = Math.abs(this.y(evalTrack(track, this.t(p.x))) - p.y);
      if (distance < 10 && (!best || distance < best.distance)) best = { track, distance };
    }
    if (!best) return;
    const { track } = best;
    const time = snapTime(this.host, this.t(p.x), this.secondsPerPixel(), new Set()).time;
    const value = evalTrack(track, time);
    this.host.editLayers((layers) => {
      const target = layers.find((item) => item.id === layer.id);
      if (target) upsertKey(target, track.property, time, value);
    });
  }

  private toggleBroken(): void {
    const selection = this.host.selection();
    this.host.editLayers((layers) => {
      const keys = resolveRefs(layers, selection).filter(({ key }) => key.mode === "free");
      const broken = !keys.every(({ key }) => key.broken);
      for (const { track, key } of keys) {
        key.broken = broken;
        if (!broken) key.inSlope = key.outSlope;
        else key.inSlope = inSlope(track.keys, track.keys.indexOf(key));
      }
    });
  }

  /** Reflect the current key selection in the toolbar. */
  syncToolbar(): void {
    const keys = resolveRefs(this.host.project().layers, this.host.selection());
    for (const mode of ["auto", "linear", "step", "free"] as KeyMode[]) pressed(byId(`gm-${mode}`), keys.length > 0 && keys.every(({ key }) => key.mode === mode));
    pressed(byId("gm-broken"), keys.some(({ key }) => key.broken));
  }
}
