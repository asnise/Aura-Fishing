// Parent / child layers. A child's position is an offset from its parent, rotated by the parent's rotation about Y
// (same convention as the game: x' = x cos - z sin, z' = x sin + z cos), and its rotation adds to the parent's.
// A hidden parent hides its whole subtree. Size does not inherit.
import type { Layer, Vec3 } from './model.js';

export interface World { position: Vec3; rotation: number; visible: boolean }

const RAD = Math.PI / 180;

export function rotateY(v: Vec3, degrees: number): Vec3 {
  const c = Math.cos(degrees * RAD), s = Math.sin(degrees * RAD);
  return [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c];
}

/** `yaw` is the player's facing; it only applies to layers with follow 'character'. */
export function combine(parent: World | undefined, layer: { position: Vec3; rotation: number; visible: boolean; follow?: string }, yaw = 0): World {
  const turn = (parent?.rotation ?? 0) + (layer.follow === 'character' ? yaw : 0);
  const offset = rotateY(layer.position, turn);
  const base = parent?.position ?? [0, 0, 0];
  return {
    position: [base[0] + offset[0], base[1] + offset[1], base[2] + offset[2]],
    rotation: turn + layer.rotation,
    visible: (parent?.visible ?? true) && layer.visible,
  };
}

/** World transform of every layer. Pass layers already evaluated at the playhead (withTracks). */
export function computeWorlds(layers: readonly Layer[], characterYaw = 0): Map<string, World> {
  const byId = new Map(layers.map(layer => [layer.id, layer]));
  const worlds = new Map<string, World>();
  const visit = (layer: Layer, depth: number): World => {
    const known = worlds.get(layer.id);
    if (known) return known;
    const parent = layer.parent ? byId.get(layer.parent) : undefined;
    const world = combine(parent && depth < layers.length ? visit(parent, depth + 1) : undefined, layer, characterYaw);
    worlds.set(layer.id, world);
    return world;
  };
  for (const layer of layers) visit(layer, 0);
  return worlds;
}

/** Local position / rotation that puts a layer at `world` under `parent`. */
export function toLocal(parent: World | undefined, world: { position: Vec3; rotation: number }, extraTurn = 0): { position: Vec3; rotation: number } {
  const turn = (parent?.rotation ?? 0) + extraTurn;
  const base = parent?.position ?? [0, 0, 0];
  const offset: Vec3 = [world.position[0] - base[0], world.position[1] - base[1], world.position[2] - base[2]];
  return { position: rotateY(offset, -turn), rotation: world.rotation - turn };
}

export const childrenOf = (layers: readonly Layer[], parent: string | null): Layer[] => layers.filter(layer => (layer.parent ?? null) === parent);

export function descendants(layers: readonly Layer[], id: string): Set<string> {
  const out = new Set<string>();
  const stack = [id];
  while (stack.length) {
    const current = stack.pop()!;
    for (const layer of layers) if (layer.parent === current && !out.has(layer.id)) { out.add(layer.id); stack.push(layer.id); }
  }
  return out;
}

export interface Row { layer: Layer; depth: number; hasChildren: boolean }

/** Tree order (parents before children, siblings in array order), skipping collapsed subtrees. */
export function flatten(layers: readonly Layer[], collapsed: ReadonlySet<string> = new Set()): Row[] {
  const rows: Row[] = [];
  const known = new Set(layers.map(layer => layer.id));
  const walk = (parent: string | null, depth: number): void => {
    for (const layer of layers) {
      const owner = layer.parent && known.has(layer.parent) ? layer.parent : null;
      if (owner !== parent) continue;
      const hasChildren = layers.some(item => item.parent === layer.id);
      rows.push({ layer, depth, hasChildren });
      if (hasChildren && !collapsed.has(layer.id) && depth < 64) walk(layer.id, depth + 1);
    }
  };
  walk(null, 0);
  return rows;
}

const ANIMATED_TRANSFORM = ['position.x', 'position.y', 'position.z', 'rotation'];

/**
 * Move `id` under `parentId` (null = top level), placed before `beforeId` among all layers (null = last).
 * With `worlds` the layer keeps its place in the scene (unless its position or rotation is animated).
 */
export function reparent(layers: Layer[], id: string, parentId: string | null, beforeId: string | null, worlds?: Map<string, World>, characterYaw = 0): boolean {
  const index = layers.findIndex(layer => layer.id === id);
  if (index < 0 || id === parentId || beforeId === id) return false;
  if (parentId && (!layers.some(layer => layer.id === parentId) || descendants(layers, id).has(parentId))) return false;
  const [layer] = layers.splice(index, 1);
  const world = worlds?.get(id);
  if (world && !layer.tracks.some(track => ANIMATED_TRANSFORM.includes(track.property))) {
    const local = toLocal(parentId ? worlds!.get(parentId) : undefined, world, layer.follow === 'character' ? characterYaw : 0);
    layer.position = local.position;
    layer.rotation = Math.max(-36000, Math.min(36000, local.rotation));
  }
  layer.parent = parentId;
  const at = beforeId ? layers.findIndex(item => item.id === beforeId) : -1;
  layers.splice(at < 0 ? layers.length : at, 0, layer);
  return true;
}

/** Deep copy of a layer and its descendants with fresh ids; the copy of `id` is first. */
export function cloneSubtree(layers: readonly Layer[], id: string): Layer[] {
  const ids = new Set([id, ...descendants(layers, id)]);
  const map = new Map([...ids].map(old => [old, crypto.randomUUID()]));
  return layers.filter(layer => ids.has(layer.id)).map(layer => {
    const copy = structuredClone(layer);
    copy.id = map.get(layer.id)!;
    copy.parent = layer.id === id ? layer.parent : map.get(layer.parent ?? '') ?? layer.parent;
    if (layer.id === id) copy.name += ' copy';
    return copy;
  });
}

/** Throws a readable message when a parent is missing, is the layer itself, or forms a loop. */
export function checkHierarchy(layers: readonly Layer[]): string | null {
  const byId = new Map(layers.map(layer => [layer.id, layer]));
  for (const [index, layer] of layers.entries()) {
    if (!layer.parent) continue;
    if (layer.parent === layer.id) return `layers[${index}].parent cannot be the layer itself`;
    if (!byId.has(layer.parent)) return `layers[${index}].parent does not match a layer ID`;
    const seen = new Set([layer.id]);
    for (let current = byId.get(layer.parent); current; current = current.parent ? byId.get(current.parent) : undefined) {
      if (seen.has(current.id)) return `layers[${index}].parent forms a loop`;
      seen.add(current.id);
    }
  }
  return null;
}
