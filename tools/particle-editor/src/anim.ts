// Keyframe animation core: property registry, track evaluation (Hermite / linear / step) and key edit helpers.
// Pure functions, shared by the preview renderer, the editor UI and the tests.
import type { Layer } from './model.js';

export type KeyMode = 'auto' | 'linear' | 'step' | 'free';
export const KEY_MODES: readonly KeyMode[] = ['auto', 'linear', 'step', 'free'];

/** `time` is project seconds. Slopes are value units per second and only used when mode is `free`. */
export interface Key {
  id: string;
  time: number;
  value: number;
  mode: KeyMode;
  inSlope: number;
  outSlope: number;
  /** Free tangents: when false, editing one handle mirrors the other. */
  broken: boolean;
}
export interface Track { property: string; keys: Key[] }

export interface PropertyInfo {
  path: string;
  label: string;
  group: 'Transform' | 'Appearance' | 'Sprite' | 'Emitter' | 'Ribbon';
  min: number;
  max: number;
  kinds?: readonly Layer['kind'][];
  /** Curve color in the graph. */
  color: string;
}

export const MAX_KEYS = 512;
export const MAX_TIME = 600;

export const PROPERTIES: readonly PropertyInfo[] = [
  { path: 'position.x', label: 'Position X', group: 'Transform', min: -1000, max: 1000, color: '#ef4444' },
  { path: 'position.y', label: 'Position Y', group: 'Transform', min: -1000, max: 1000, color: '#22c55e' },
  { path: 'position.z', label: 'Position Z', group: 'Transform', min: -1000, max: 1000, color: '#3b82f6' },
  { path: 'size.w', label: 'Size W', group: 'Transform', min: 0.001, max: 1000, color: '#f59e0b' },
  { path: 'size.h', label: 'Size H', group: 'Transform', min: 0.001, max: 1000, color: '#a78bfa' },
  { path: 'rotation', label: 'Rotation', group: 'Transform', min: -36000, max: 36000, color: '#38bdf8' },
  { path: 'opacity', label: 'Opacity', group: 'Appearance', min: 0, max: 1, color: '#e5e7eb' },
  { path: 'sprite.tilt', label: 'Tilt', group: 'Sprite', min: -360, max: 360, kinds: ['sprite'], color: '#f472b6' },
  { path: 'emitter.rate', label: 'Rate', group: 'Emitter', min: 0, max: 600, kinds: ['emitter'], color: '#fb923c' },
  { path: 'emitter.speed', label: 'Speed', group: 'Emitter', min: 0, max: 250, kinds: ['emitter'], color: '#34d399' },
  { path: 'emitter.spread', label: 'Spread', group: 'Emitter', min: 0, max: 360, kinds: ['emitter'], color: '#60a5fa' },
  { path: 'emitter.radius', label: 'Radius', group: 'Emitter', min: 0, max: 250, kinds: ['emitter'], color: '#c084fc' },
  { path: 'emitter.gravity', label: 'Gravity', group: 'Emitter', min: -250, max: 250, kinds: ['emitter'], color: '#facc15' },
  { path: 'ribbon.radius', label: 'Radius', group: 'Ribbon', min: 0.001, max: 250, kinds: ['ribbon'], color: '#fb923c' },
  { path: 'ribbon.tilt', label: 'Tilt', group: 'Ribbon', min: -360, max: 360, kinds: ['ribbon'], color: '#f472b6' },
  { path: 'ribbon.arc', label: 'Arc', group: 'Ribbon', min: 1, max: 360, kinds: ['ribbon'], color: '#34d399' },
  { path: 'ribbon.phase', label: 'Phase', group: 'Ribbon', min: -36000, max: 36000, kinds: ['ribbon'], color: '#60a5fa' },
];

const byPath = new Map(PROPERTIES.map(info => [info.path, info]));
export const propertyInfo = (path: string): PropertyInfo | undefined => byPath.get(path);
export const propertiesFor = (kind: Layer['kind']): PropertyInfo[] => PROPERTIES.filter(info => !info.kinds || info.kinds.includes(kind));
export const appliesTo = (path: string, kind: Layer['kind']): boolean => {
  const info = byPath.get(path);
  return !!info && (!info.kinds || info.kinds.includes(kind));
};

/** Inspector field labels (data-field) -> animatable property. */
export const FIELD_PROPERTY: Record<string, string> = {
  'Position X': 'position.x', 'Position Y': 'position.y', 'Position Z': 'position.z',
  'Size W': 'size.w', 'Size H': 'size.h', 'Rotation (deg)': 'rotation', Opacity: 'opacity',
  'Tilt (deg)': 'sprite.tilt', 'Rate (/s)': 'emitter.rate', Speed: 'emitter.speed', 'Spread (deg)': 'emitter.spread',
  Radius: 'emitter.radius', Gravity: 'emitter.gravity', 'Arc (deg)': 'ribbon.arc', 'Phase (deg)': 'ribbon.phase',
};

export function getProp(layer: Layer, path: string): number | undefined {
  switch (path) {
    case 'position.x': return layer.position[0];
    case 'position.y': return layer.position[1];
    case 'position.z': return layer.position[2];
    case 'size.w': return layer.size[0];
    case 'size.h': return layer.size[1];
    case 'rotation': return layer.rotation;
    case 'opacity': return layer.opacity;
  }
  const [group, name] = path.split('.');
  const bag = (layer as unknown as Record<string, Record<string, unknown> | undefined>)[group];
  const value = bag?.[name];
  return typeof value === 'number' ? value : undefined;
}

export function setProp(layer: Layer, path: string, value: number): void {
  switch (path) {
    case 'position.x': layer.position[0] = value; return;
    case 'position.y': layer.position[1] = value; return;
    case 'position.z': layer.position[2] = value; return;
    case 'size.w': layer.size[0] = value; return;
    case 'size.h': layer.size[1] = value; return;
    case 'rotation': layer.rotation = value; return;
    case 'opacity': layer.opacity = value; return;
  }
  const [group, name] = path.split('.');
  const bag = (layer as unknown as Record<string, Record<string, unknown> | undefined>)[group];
  if (bag && typeof bag[name] === 'number') bag[name] = value;
}

let counter = 0;
export function keyId(): string {
  counter = (counter + 1) % 1e6;
  return Date.now().toString(36) + counter.toString(36) + Math.floor(Math.random() * 1296).toString(36);
}

export function makeKey(time: number, value: number, mode: KeyMode = 'auto'): Key {
  return { id: keyId(), time, value, mode, inSlope: 0, outSlope: 0, broken: false };
}

export function sortKeys(track: Track): void {
  track.keys.sort((a, b) => a.time - b.time);
}

// ---- evaluation ----

function autoSlope(keys: readonly Key[], index: number): number {
  const prev = keys[index - 1], next = keys[index + 1], key = keys[index];
  if (!prev || !next) return 0;
  const before = key.value - prev.value, after = next.value - key.value;
  // Flat at local extremes so auto curves never overshoot.
  if (before * after <= 0) return 0;
  return (next.value - prev.value) / Math.max(1e-6, next.time - prev.time);
}

export function outSlope(keys: readonly Key[], index: number): number {
  const key = keys[index], next = keys[index + 1];
  if (key.mode === 'free') return key.outSlope;
  if (key.mode === 'linear' && next) return (next.value - key.value) / Math.max(1e-6, next.time - key.time);
  return autoSlope(keys, index);
}

export function inSlope(keys: readonly Key[], index: number): number {
  const key = keys[index], prev = keys[index - 1];
  if (key.mode === 'free') return key.broken ? key.inSlope : key.outSlope;
  if (key.mode === 'linear' && prev) return (key.value - prev.value) / Math.max(1e-6, key.time - prev.time);
  return autoSlope(keys, index);
}

export function evalTrack(track: Track, time: number): number {
  const keys = track.keys;
  if (keys.length === 0) return 0;
  if (time <= keys[0].time) return keys[0].value;
  const last = keys[keys.length - 1];
  if (time >= last.time) return last.value;
  let low = 0, high = keys.length - 1;
  while (high - low > 1) {
    const mid = (low + high) >> 1;
    if (keys[mid].time <= time) low = mid; else high = mid;
  }
  const a = keys[low], b = keys[high];
  if (a.mode === 'step') return a.value;
  const dt = b.time - a.time;
  const s = (time - a.time) / dt;
  const m0 = outSlope(keys, low) * dt, m1 = inSlope(keys, high) * dt;
  const s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * a.value + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * b.value + (s3 - s2) * m1;
}

export function clampProp(path: string, value: number): number {
  const info = byPath.get(path);
  return info ? Math.min(info.max, Math.max(info.min, value)) : value;
}

/** Copy of `layer` with every animated property evaluated at `time` (same object when nothing is animated). */
export function withTracks(layer: Layer, time: number): Layer {
  const tracks = layer.tracks;
  if (!tracks || tracks.length === 0) return layer;
  const copy = { ...layer, position: [...layer.position], size: [...layer.size] } as Layer;
  const nested = copy as unknown as Record<string, Record<string, unknown> | undefined>;
  for (const group of ['sprite', 'emitter', 'ribbon']) {
    if (nested[group]) nested[group] = { ...nested[group] };
  }
  for (const track of tracks) {
    if (track.keys.length > 0 && appliesTo(track.property, layer.kind)) setProp(copy, track.property, clampProp(track.property, evalTrack(track, time)));
  }
  return copy;
}

// ---- editing helpers (operate on a draft layer) ----

export const KEY_EPSILON = 1 / 240;

export function findTrack(layer: Layer, path: string): Track | undefined {
  return layer.tracks.find(track => track.property === path);
}

export function keyAt(track: Track | undefined, time: number, epsilon = KEY_EPSILON): Key | undefined {
  return track?.keys.find(key => Math.abs(key.time - time) <= epsilon);
}

export function upsertKey(layer: Layer, path: string, time: number, value: number, mode?: KeyMode): Key {
  let track = findTrack(layer, path);
  if (!track) {
    track = { property: path, keys: [] };
    layer.tracks.push(track);
  }
  const existing = keyAt(track, time);
  const clamped = clampProp(path, value);
  if (existing) {
    existing.value = clamped;
    if (mode) existing.mode = mode;
    return existing;
  }
  const key = makeKey(Math.min(MAX_TIME, Math.max(0, time)), clamped, mode ?? 'auto');
  track.keys.push(key);
  sortKeys(track);
  return key;
}

export function removeKey(layer: Layer, path: string, id: string): void {
  const track = findTrack(layer, path);
  if (!track) return;
  track.keys = track.keys.filter(key => key.id !== id);
  if (track.keys.length === 0) layer.tracks = layer.tracks.filter(item => item !== track);
}

export interface KeyRef { layerId: string; property: string; keyId: string }
export const refString = (ref: KeyRef): string => `${ref.layerId}\u0000${ref.property}\u0000${ref.keyId}`;
export function parseRef(text: string): KeyRef {
  const [layerId, property, id] = text.split('\u0000');
  return { layerId, property, keyId: id };
}

export function allKeys(layers: readonly Layer[]): { layer: Layer; track: Track; key: Key }[] {
  return layers.flatMap(layer => layer.tracks.flatMap(track => track.keys.map(key => ({ layer, track, key }))));
}

/** Resolve a set of key refs to live keys in `layers`. */
export function resolveRefs(layers: readonly Layer[], refs: ReadonlySet<string>): { layer: Layer; track: Track; key: Key }[] {
  return allKeys(layers).filter(({ layer, track, key }) => refs.has(refString({ layerId: layer.id, property: track.property, keyId: key.id })));
}

export function deleteKeys(layers: Layer[], refs: ReadonlySet<string>): number {
  let count = 0;
  for (const layer of layers) {
    for (const track of layer.tracks) {
      const before = track.keys.length;
      track.keys = track.keys.filter(key => !refs.has(refString({ layerId: layer.id, property: track.property, keyId: key.id })));
      count += before - track.keys.length;
    }
    layer.tracks = layer.tracks.filter(track => track.keys.length > 0);
  }
  return count;
}

/** Re-sort tracks and merge keys that landed on the same time (the moved one wins). */
export function normalizeTracks(layer: Layer, preferred: ReadonlySet<string> = new Set()): void {
  for (const track of layer.tracks) {
    sortKeys(track);
    const out: Key[] = [];
    for (const key of track.keys) {
      const previous = out[out.length - 1];
      if (previous && Math.abs(previous.time - key.time) < 1e-4) {
        const keep = preferred.has(refString({ layerId: layer.id, property: track.property, keyId: key.id })) ? key : previous;
        out[out.length - 1] = keep;
      } else out.push(key);
    }
    track.keys = out;
  }
}

export function setMode(layers: Layer[], refs: ReadonlySet<string>, mode: KeyMode): void {
  for (const { track, key } of resolveRefs(layers, refs)) {
    if (mode === 'free' && key.mode !== 'free') {
      // Start from the current auto tangent so switching to Free does not change the curve.
      const index = track.keys.indexOf(key);
      key.outSlope = outSlope(track.keys, index);
      key.inSlope = inSlope(track.keys, index);
    }
    key.mode = mode;
  }
}

export function scaleTimes(layers: Layer[], refs: ReadonlySet<string>, pivot: number, factor: number): void {
  for (const { key } of resolveRefs(layers, refs)) key.time = Math.min(MAX_TIME, Math.max(0, pivot + (key.time - pivot) * factor));
  for (const layer of layers) normalizeTracks(layer, refs);
}

export interface ClipEntry { property: string; kind: Layer['kind']; layerId: string; dt: number; key: Omit<Key, 'id'> }

export function copyKeys(layers: readonly Layer[], refs: ReadonlySet<string>): ClipEntry[] {
  const picked = resolveRefs(layers, refs);
  if (!picked.length) return [];
  const origin = Math.min(...picked.map(({ key }) => key.time));
  return picked.map(({ layer, track, key }) => ({
    property: track.property, kind: layer.kind, layerId: layer.id, dt: key.time - origin,
    key: { time: key.time, value: key.value, mode: key.mode, inSlope: key.inSlope, outSlope: key.outSlope, broken: key.broken },
  }));
}

/** Paste onto `target` layer when given (matching properties only), else onto the keys' original layers. Returns pasted refs. */
export function pasteKeys(layers: Layer[], clip: readonly ClipEntry[], time: number, target?: string): string[] {
  const pasted: string[] = [];
  for (const entry of clip) {
    const layer = layers.find(item => item.id === (target ?? entry.layerId));
    if (!layer || !appliesTo(entry.property, layer.kind)) continue;
    const key = upsertKey(layer, entry.property, Math.min(MAX_TIME, time + entry.dt), entry.key.value, entry.key.mode);
    key.inSlope = entry.key.inSlope; key.outSlope = entry.key.outSlope; key.broken = entry.key.broken;
    pasted.push(refString({ layerId: layer.id, property: entry.property, keyId: key.id }));
  }
  return pasted;
}

/** Times of every key in the project (for key-to-key snapping). */
export function keyTimes(layers: readonly Layer[], exclude: ReadonlySet<string> = new Set()): number[] {
  return allKeys(layers)
    .filter(({ layer, track, key }) => !exclude.has(refString({ layerId: layer.id, property: track.property, keyId: key.id })))
    .map(({ key }) => key.time);
}

export function nearestKeyTime(layers: readonly Layer[], time: number, direction: 1 | -1, onlyLayer?: string): number | undefined {
  const times = allKeys(layers).filter(({ layer }) => !onlyLayer || layer.id === onlyLayer).map(({ key }) => key.time);
  const candidates = times.filter(t => (direction > 0 ? t > time + 1e-4 : t < time - 1e-4));
  if (!candidates.length) return undefined;
  return direction > 0 ? Math.min(...candidates) : Math.max(...candidates);
}
