import { flatten } from "../hierarchy.js";
import { MAX_TIME, normalizeTracks, propertyInfo, refString, resolveRefs, scaleTimes } from "../anim.js";
import type { KeyMode } from "../anim.js";
import type { Layer, Project } from "../model.js";
import { beginKeyDrag, snapTime } from "./animstate.js";
import type { AnimHost } from "./animstate.js";
import { icon } from "./icons.js";
import { button, byId, clamp, element, pressed } from "./dom.js";

const MODE_LABEL: Record<KeyMode, string> = { auto: "Auto (smooth)", linear: "Linear", step: "Constant (step)", free: "Free tangents" };

// Dope sheet: expandable layer -> property tracks, summary and key diamonds, box select, move / scale, snapping.
export class Timeline {
  private readonly content = byId("timeline-content");
  private readonly ruler = byId("ruler");
  private readonly tracks = byId("tracks");
  private readonly playhead = byId("playhead");
  private readonly rulerHead = element("span", "ruler-head");
  private readonly timeLabel = byId("playback-time");
  private readonly playButton = byId<HTMLButtonElement>("play");
  private readonly zoomMenu = byId<HTMLSelectElement>("timeline-zoom");
  private readonly scroll = byId("timeline-scroll");
  private readonly guide = element("div", "snap-guide");
  private readonly marquee = element("div", "marquee");
  private readonly expanded = new Set<string>();
  private duration = 1;
  private time = 0;
  private zoom = 1;
  private selected: string | null = null;
  private tier = 3;
  private menu: HTMLElement | null = null;

  constructor(private readonly host: AnimHost) {
    this.guide.hidden = this.marquee.hidden = true;
    this.content.append(this.guide, this.marquee);
    this.enableScrubbing(this.ruler);
    this.ruler.addEventListener("keydown", (event) => this.onKeyDown(event));
    this.zoomMenu.addEventListener("change", () => this.setZoom(Number(this.zoomMenu.value)));
    this.timeLabel.setAttribute("aria-live", "off");
    new ResizeObserver(() => this.drawRuler()).observe(this.ruler);
    this.tracks.addEventListener("pointerdown", (event) => this.onPointerDown(event));
    this.tracks.addEventListener("dblclick", (event) => {
      const key = (event.target as Element).closest<HTMLElement>(".key");
      if (key) this.host.seek(Number(key.dataset.time));
    });
    this.tracks.addEventListener("contextmenu", (event) => this.onContextMenu(event));
    // Ctrl+wheel zooms the time axis around the cursor, middle button pans.
    this.scroll.addEventListener("wheel", (event) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      const before = this.timeAt(event.clientX);
      this.setZoom(clamp(this.zoom * Math.exp(-event.deltaY * 0.0025), 1, 40));
      const rect = this.ruler.getBoundingClientRect();
      this.scroll.scrollLeft += rect.left + (before / this.duration) * rect.width - event.clientX;
    }, { passive: false });
    this.scroll.addEventListener("pointerdown", (event) => {
      if (event.button !== 1) return;
      event.preventDefault();
      const x0 = event.clientX, left = this.scroll.scrollLeft;
      const move = (next: PointerEvent): void => { this.scroll.scrollLeft = left - (next.clientX - x0); };
      const stop = (): void => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", stop);
    });
    document.addEventListener("pointerdown", (event) => { if (this.menu && !this.menu.contains(event.target as Node)) this.closeMenu(); });
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") this.closeMenu(); });
  }

  setZoom(value: number): void {
    this.zoom = value;
    this.content.style.width = `${value * 100}%`;
    this.zoomMenu.value = [...this.zoomMenu.options].some((option) => Number(option.value) === value) ? String(value) : "";
    this.drawRuler();
  }

  expand(layerId: string): void { this.expanded.add(layerId); }

  update(project: Project, selected: string | null, tier: number): void {
    this.duration = Math.max(0.001, project.duration);
    this.selected = selected;
    this.tier = tier;
    this.ruler.setAttribute("aria-valuemax", String(project.duration));
    const rows: HTMLElement[] = [];
    for (const { layer, depth } of flatten(project.layers)) {
      rows.push(this.layerRow(layer, depth));
      if (this.expanded.has(layer.id)) for (const track of layer.tracks) rows.push(this.trackRow(layer, track));
    }
    this.tracks.replaceChildren(...rows);
    this.drawRuler();
    this.updateTime(this.time);
  }

  updateTime(time: number): void {
    this.time = clamp(time, 0, this.duration);
    const fraction = this.time / this.duration;
    this.playhead.style.left = `calc(var(--track-label-width) + (100% - var(--track-label-width)) * ${fraction})`;
    this.rulerHead.style.left = `${fraction * 100}%`;
    const value = this.time.toFixed(2);
    this.ruler.setAttribute("aria-valuenow", value);
    this.ruler.setAttribute("aria-valuetext", `${value} seconds`);
    this.timeLabel.textContent = `${value} / ${this.duration.toFixed(2)} s`;
  }

  updatePlaying(playing: boolean): void {
    pressed(this.playButton, playing);
    this.playButton.replaceChildren(icon(playing ? "LuPause" : "LuPlay", 13), playing ? "Pause" : "Play");
  }

  private timeAt(clientX: number): number {
    const bounds = this.ruler.getBoundingClientRect();
    return bounds.width > 0 ? clamp((clientX - bounds.left) / bounds.width, 0, 1) * this.duration : 0;
  }

  private drawRuler(): void {
    const roughStep = this.duration / Math.max(2, Math.floor(this.ruler.clientWidth / 78));
    const magnitude = 10 ** Math.floor(Math.log10(roughStep));
    const step = [1, 2, 5, 10].map((value) => value * magnitude).find((value) => value >= roughStep) ?? this.duration;
    const count = Math.floor(this.duration / step + 1e-9);
    const decimals = Math.max(0, -Math.floor(Math.log10(step)));
    const ticks: HTMLElement[] = [];
    for (let index = 0; index <= count; index++) {
      const time = index * step;
      if (index > 0 && this.duration - time < step / 2) break;
      const tick = element("span", "ruler-tick", `${time.toFixed(decimals)}s`);
      tick.style.left = `${time / this.duration * 100}%`;
      ticks.push(tick);
    }
    const endTime = Number(this.duration.toFixed(Math.max(2, decimals)));
    const last = element("span", "ruler-tick ruler-end", `${endTime}s`);
    last.style.left = "100%";
    this.ruler.replaceChildren(...ticks, last, this.rulerHead);
    this.content.style.setProperty("--tick-width", `${step / this.duration * 100}%`);
  }

  // ---- rows ----
  private layerRow(layer: Layer, depth: number): HTMLElement {
    const row = element("div", "timeline-row layer-track");
    row.dataset.selected = String(layer.id === this.selected);
    row.dataset.visible = String(layer.visible && layer.tier <= this.tier);
    row.dataset.kind = layer.kind;
    row.dataset.layer = layer.id;

    const label = element("div", "track-label layer-label");
    label.style.setProperty("--depth", String(depth));
    const hasTracks = layer.tracks.length > 0;
    const open = this.expanded.has(layer.id);
    const toggle = button("", () => {
      if (open) this.expanded.delete(layer.id); else this.expanded.add(layer.id);
      this.update(this.host.project(), this.selected, this.tier);
    }, "fold");
    if (hasTracks) toggle.append(icon(open ? "LuChevronDown" : "LuChevronRight", 12));
    toggle.disabled = !hasTracks;
    toggle.setAttribute("aria-label", open ? "Collapse tracks" : "Expand tracks");
    const name = button(layer.name, () => this.host.selectLayer(layer.id), "layer-name");
    name.title = layer.name;
    pressed(name, layer.id === this.selected);
    label.append(toggle, element("span", "kind-mark"), name);

    const lane = element("div", "track-lane");
    const start = clamp(layer.timing.start / this.duration, 0, 1);
    const end = clamp((layer.timing.start + layer.timing.duration) / this.duration, start, 1);
    if (end > start) {
      const clip = element("div", "track-clip");
      clip.style.left = `${start * 100}%`;
      clip.style.width = `${(end - start) * 100}%`;
      clip.title = `${layer.name} (${layer.timing.start.toFixed(2)}-${(layer.timing.start + layer.timing.duration).toFixed(2)} s)`;
      lane.append(clip);
    }
    // Summary diamonds: every key of every property at the same time, moved together.
    const groups = new Map<string, string[]>();
    for (const track of layer.tracks) {
      for (const key of track.keys) {
        const slot = key.time.toFixed(3);
        const refs = groups.get(slot) ?? [];
        refs.push(refString({ layerId: layer.id, property: track.property, keyId: key.id }));
        groups.set(slot, refs);
      }
    }
    for (const [slot, refs] of groups) {
      const marker = element("button", "key summary");
      marker.type = "button";
      marker.style.left = `${Number(slot) / this.duration * 100}%`;
      marker.dataset.refs = refs.join(",");
      marker.dataset.time = slot;
      marker.classList.toggle("sel", refs.every((ref) => this.host.selection().has(ref)));
      marker.title = `${refs.length} key(s) at ${slot} s`;
      lane.append(marker);
    }
    row.append(label, lane);
    return row;
  }

  private trackRow(layer: Layer, track: Layer["tracks"][number]): HTMLElement {
    const info = propertyInfo(track.property);
    const row = element("div", "timeline-row sub-track");
    row.dataset.layer = layer.id;
    row.dataset.property = track.property;
    const label = element("div", "track-label sub-label");
    const chip = element("span", "curve-chip");
    chip.style.background = info?.color ?? "#999";
    const remove = button("", () => this.host.editLayers((layers) => {
      const target = layers.find((item) => item.id === layer.id);
      if (target) target.tracks = target.tracks.filter((item) => item.property !== track.property);
    }), "remove-track");
    remove.append(icon("LuX", 11));
    remove.title = "Delete track";
    label.append(chip, element("span", "sub-name", info?.label ?? track.property), remove);
    label.title = `${layer.name}: ${info?.label ?? track.property}`;
    const lane = element("div", "track-lane");
    for (const key of track.keys) {
      const ref = refString({ layerId: layer.id, property: track.property, keyId: key.id });
      const marker = element("button", `key m-${key.mode}`);
      marker.type = "button";
      marker.style.left = `${key.time / this.duration * 100}%`;
      marker.dataset.refs = ref;
      marker.dataset.time = String(key.time);
      marker.classList.toggle("sel", this.host.selection().has(ref));
      marker.title = `${info?.label ?? track.property} = ${Number(key.value.toFixed(4))} @ ${key.time.toFixed(3)} s (${key.mode})`;
      lane.append(marker);
    }
    row.append(label, lane);
    return row;
  }

  // ---- interaction ----
  private onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    const target = event.target as Element;
    const marker = target.closest<HTMLElement>(".key");
    if (marker) { this.startKeyDrag(event, marker.dataset.refs!.split(",")); return; }
    if (target.closest(".track-label")) return;
    const row = target.closest<HTMLElement>(".timeline-row");
    if (target.closest(".track-lane") && row) this.startMarquee(event, row);
  }

  private startKeyDrag(event: PointerEvent, refs: string[]): void {
    event.preventDefault();
    const additive = event.ctrlKey || event.metaKey;
    let selection = new Set(this.host.selection());
    if (additive) {
      if (refs.every((ref) => selection.has(ref))) refs.forEach((ref) => selection.delete(ref)); else refs.forEach((ref) => selection.add(ref));
    } else if (event.shiftKey) refs.forEach((ref) => selection.add(ref));
    else if (!refs.every((ref) => selection.has(ref))) selection = new Set(refs);
    const layerId = refs[0].split("\u0000")[0];
    this.host.setSelection(selection);
    if (layerId !== this.selected) this.host.selectLayer(layerId);

    const layers = this.host.project().layers;
    const start = new Map<string, number>();
    for (const { layer, track, key } of resolveRefs(layers, selection)) start.set(refString({ layerId: layer.id, property: track.property, keyId: key.id }), key.time);
    if (!start.size) return;
    const anchor = start.get(refs[0]) ?? Math.min(...start.values());
    const pivot = Math.min(...start.values());
    const x0 = event.clientX;
    const bounds = this.ruler.getBoundingClientRect();
    const secondsPerPixel = this.duration / Math.max(1, bounds.width);
    let drag: ReturnType<typeof beginKeyDrag> | null = null;
    let moved = false;

    const move = (next: PointerEvent): void => {
      if (!moved && Math.abs(next.clientX - x0) < 3) return;
      moved = true;
      drag ??= beginKeyDrag(this.host);
      const raw = anchor + (next.clientX - x0) * secondsPerPixel;
      if (next.altKey) {
        const factor = anchor - pivot > 1e-6 ? clamp((raw - pivot) / (anchor - pivot), 0.05, 20) : 1;
        drag.update((all) => scaleTimes(all, selection, pivot, factor));
        this.showGuide(null);
        return;
      }
      const snapped = snapTime(this.host, raw, secondsPerPixel, selection);
      const delta = Math.max(snapped.time - anchor, -pivot);
      drag.update((all) => {
        for (const { layer, track, key } of resolveRefs(all, selection)) {
          key.time = Math.min(MAX_TIME, Math.max(0, (start.get(refString({ layerId: layer.id, property: track.property, keyId: key.id })) ?? key.time) + delta));
        }
        for (const layer of all) normalizeTracks(layer, selection);
      });
      this.showGuide(snapped.guide);
    };
    const stop = (): void => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      drag?.end();
      this.showGuide(null);
      if (!moved && !additive && !event.shiftKey && selection.size > refs.length) this.host.setSelection(new Set(refs));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  }

  private startMarquee(event: PointerEvent, row: HTMLElement): void {
    event.preventDefault();
    const x0 = event.clientX, y0 = event.clientY;
    const initial = event.ctrlKey || event.metaKey ? new Set(this.host.selection()) : new Set<string>();
    let moved = false;
    const move = (next: PointerEvent): void => {
      if (!moved && Math.hypot(next.clientX - x0, next.clientY - y0) < 4) return;
      moved = true;
      const left = Math.min(x0, next.clientX), right = Math.max(x0, next.clientX);
      const top = Math.min(y0, next.clientY), bottom = Math.max(y0, next.clientY);
      const box = this.content.getBoundingClientRect();
      Object.assign(this.marquee.style, { left: `${left - box.left}px`, top: `${top - box.top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
      this.marquee.hidden = false;
      const hit = new Set(initial);
      for (const marker of this.tracks.querySelectorAll<HTMLElement>(".key:not(.summary)")) {
        const rect = marker.getBoundingClientRect();
        if (rect.right >= left && rect.left <= right && rect.bottom >= top && rect.top <= bottom) hit.add(marker.dataset.refs!);
      }
      this.host.setSelection(hit);
    };
    const stop = (next: PointerEvent): void => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      this.marquee.hidden = true;
      if (!moved) {
        if (row.dataset.layer && row.dataset.layer !== this.selected) this.host.selectLayer(row.dataset.layer);
        this.host.seek(this.timeAt(next.clientX));
        if (!initial.size) this.host.setSelection(new Set());
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  }

  private showGuide(time: number | null): void {
    this.guide.hidden = time === null;
    if (time !== null) this.guide.style.left = `calc(var(--track-label-width) + (100% - var(--track-label-width)) * ${time / this.duration})`;
  }

  private onContextMenu(event: MouseEvent): void {
    const marker = (event.target as Element).closest<HTMLElement>(".key");
    if (!marker) return;
    event.preventDefault();
    const refs = marker.dataset.refs!.split(",");
    if (!refs.every((ref) => this.host.selection().has(ref))) this.host.setSelection(new Set(refs));
    this.closeMenu();
    const menu = element("div", "popup ctxmenu");
    for (const mode of Object.keys(MODE_LABEL) as KeyMode[]) menu.append(button(MODE_LABEL[mode], () => { this.closeMenu(); this.host.setMode(mode); }));
    menu.append(element("div", "menu-sep"), button("Copy", () => { this.closeMenu(); this.host.copy(); }), button("Paste at playhead", () => { this.closeMenu(); this.host.paste(); }), button("Delete", () => { this.closeMenu(); this.host.deleteSelected(); }));
    Object.assign(menu.style, { position: "fixed", left: `${event.clientX}px`, top: `${event.clientY}px` });
    document.body.append(menu);
    this.menu = menu;
  }

  private closeMenu(): void { this.menu?.remove(); this.menu = null; }

  private enableScrubbing(target: HTMLElement): void {
    const scrub = (event: PointerEvent) => {
      const bounds = target.getBoundingClientRect();
      if (bounds.width > 0) this.host.seek(clamp((event.clientX - bounds.left) / bounds.width, 0, 1) * this.duration);
    };
    target.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || (event.target as Element).closest("button")) return;
      target.setPointerCapture(event.pointerId);
      scrub(event);
    });
    target.addEventListener("pointermove", (event) => {
      if (target.hasPointerCapture(event.pointerId)) scrub(event);
    });
  }

  private onKeyDown(event: KeyboardEvent): void {
    const step = event.shiftKey ? 0.25 : 1 / 30;
    const targets: Record<string, number> = {
      ArrowRight: this.time + step,
      ArrowUp: this.time + step,
      ArrowLeft: this.time - step,
      ArrowDown: this.time - step,
      Home: 0,
      End: this.duration,
    };
    if (!(event.key in targets)) return;
    event.preventDefault();
    event.stopPropagation();
    this.host.seek(targets[event.key]);
  }
}
