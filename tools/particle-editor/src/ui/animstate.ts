import { keyTimes } from "../anim.js";
import type { KeyMode } from "../anim.js";
import type { Layer, Project } from "../model.js";

/** Shared snapping settings for the dope sheet and the curve editor. */
export const config = { fps: 30, valueStep: 0 };

export interface AnimHost {
  project: () => Project;
  layerId: () => string | null;
  tier: () => number;
  time: () => number;
  selection: () => ReadonlySet<string>;
  setSelection: (next: Set<string>) => void;
  selectLayer: (id: string) => void;
  seek: (time: number) => void;
  /** Edit keyframe data. Wrapped in the app's undo / validation pipeline. */
  editLayers: (change: (layers: Layer[]) => void) => void;
  setMode: (mode: KeyMode) => void;
  deleteSelected: () => void;
  copy: () => void;
  paste: () => void;
}

export interface Snapped { time: number; guide: number | null }

/** Frame snap, then playhead / key-to-key snap within `pixels` screen pixels (smart guideline target returned). */
export function snapTime(host: AnimHost, time: number, secondsPerPixel: number, exclude: ReadonlySet<string>): Snapped {
  let result = Math.max(0, time);
  if (config.fps > 0) result = Math.round(result * config.fps) / config.fps;
  const reach = 6 * secondsPerPixel;
  let best: number | null = null;
  for (const candidate of [host.time(), ...keyTimes(host.project().layers, exclude)]) {
    if (Math.abs(candidate - time) <= reach && (best === null || Math.abs(candidate - time) < Math.abs(best - time))) best = candidate;
  }
  return best === null ? { time: result, guide: null } : { time: best, guide: best };
}

export function snapValue(value: number): number {
  return config.valueStep > 0 ? Math.round(value / config.valueStep) * config.valueStep : value;
}

/**
 * Non-destructive key drag: every update rebuilds the affected tracks from the state at pointer-down,
 * so keys that pass over each other never get merged away until the drag ends. One undo step per drag.
 */
export function beginKeyDrag(host: AnimHost): { update: (change: (layers: Layer[]) => void) => void; end: () => void } {
  const base = new Map(host.project().layers.map((layer) => [layer.id, structuredClone(layer.tracks)]));
  window.dispatchEvent(new Event("scrub-start"));
  return {
    update(change) {
      host.editLayers((layers) => {
        for (const layer of layers) {
          const tracks = base.get(layer.id);
          if (tracks) layer.tracks = structuredClone(tracks);
        }
        change(layers);
      });
    },
    end() { window.dispatchEvent(new Event("scrub-end")); },
  };
}
