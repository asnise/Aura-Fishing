import "./menu.js";
import { Viewport } from "./viewport.js";
import {
  allKeys, appliesTo, copyKeys, deleteKeys, findTrack, getProp, keyAt, nearestKeyTime, pasteKeys, propertiesFor,
  refString, removeKey, setMode as setKeyMode, setProp, upsertKey, withTracks,
} from "../anim.js";
import type { ClipEntry, KeyMode } from "../anim.js";
import { config } from "./animstate.js";
import type { AnimHost } from "./animstate.js";
import { initVideoExport } from "./export.js";
import { Graph } from "./graph.js";
import { hydrateIcons } from "./icons.js";
import { onDock } from "./layout.js";
import { childrenOf, cloneSubtree, computeWorlds, descendants, reparent, toLocal } from "../hierarchy.js";
import { createLayer, createProject, parseProject } from "../model.js";
import type { Asset, Camera, Layer, Project, Tier } from "../model.js";
import { PreviewRenderer } from "../render/preview.js";
import { ApiError, eventsUrl, request, textureUrl } from "./api.js";
import type { FileState, RecentEntry, Sample } from "./api.js";
import { initHub } from "./hub.js";
import { button, byId, clamp, element, pressed, keyName } from "./dom.js";
import { Inspector } from "./inspector.js";
import type { InspectorMode, ProjectEdit } from "./inspector.js";
import { Library } from "./library.js";
import { Timeline } from "./timeline.js";

type Snapshot = { project: Project; layerId: string | null; assetId: string | null; mode: InspectorMode };

const canvas = byId<HTMLCanvasElement>("preview");
const workspace = byId("workspace");
const inspectorBody = byId("inspector-body");
const samplesDialog = byId<HTMLDialogElement>("samples-dialog");
const layerMenu = byId<HTMLSelectElement>("add-layer");
const tierMenu = byId<HTMLSelectElement>("preview-tier");
const speedMenu = byId<HTMLSelectElement>("playback-speed");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const hub = initHub({
  open: (path) => openRecent(path),
  openSample: (id) => replaceFile("/api/sample", "Opening example", { id }),
  create: () => replaceFile("/api/new", "Creating project"),
  browse: () => replaceFile("/api/open", "Opening project"),
  remove: (path) => forgetFile(path),
  clear: () => updateRecent("clear"),
});
const undoStack: Snapshot[] = [];
const redoStack: Snapshot[] = [];

let project = createProject();
let savedSignature = JSON.stringify(project);
let filePath: string | null = null;
let revision: string | null = null;
let assetVersion = 0;
let layerId: string | null = null;
let assetId: string | null = null;
let mode: InspectorMode = "properties";
let playing = false;
let playhead = 0;
let previewTier: Tier = 3;
let noSelection = false;
let redraw = true;
let ready = false;
let busy: string | null = null;
let conflict = false;
let diskError: string | undefined;
let lastAssetError: string | undefined;
let feedback: { message: string; tone: "warning" | "info" } | undefined;
let queuedEvent = false;
let inspectorLocked = false;
let rec = false;
let keySelection = new Set<string>();
let clipboard: ClipEntry[] = [];
let keysFocus = false; // last interaction was in the timeline / curve editor (Delete, copy, paste act on keys)
let lastInspectorRefresh = 0;
let transaction: { pushed: boolean } | null = null;
let eventVersion = 0;

const renderer = new PreviewRenderer(canvas, (message) => {
  if (message === lastAssetError) return;
  lastAssetError = message;
  notify(`Texture preview failed. ${message}`);
});
const animHost: AnimHost = {
  project: () => project,
  layerId: () => layerId,
  tier: () => previewTier,
  time: () => playhead,
  selection: () => keySelection,
  setSelection,
  selectLayer: (id) => selectLayer(id),
  seek,
  editLayers: (change) => { edit((draft) => change(draft.layers), true); },
  setMode: setKeyModeForSelection,
  deleteSelected: deleteSelectedKeys,
  copy: copyKeysToClipboard,
  paste: pasteKeysFromClipboard,
};
const timeline = new Timeline(animHost);
const graph = new Graph(animHost);
const library = new Library({ selectLayer, selectAsset, toggleLayer, renameLayer, texture, reparent: reparentLayer, command: layerCommand });
const inspector = new Inspector({
  project: () => project,
  edit,
  texture,
  changeSheet: importTexture,
  time: () => playhead,
  setParent: (id, parent) => reparentLayer(id, parent, null),
  toggleKey,
  useAsset: (id) => {
    const layer = activeLayer();
    if (!layer) return;
    edit((draft) => {
      const target = draft.layers.find((item) => item.id === layer.id);
      if (target) target.assetId = id;
    });
    selectLayer(layer.id, "properties");
  },
  spriteFromAsset: (id) => addLayer("sprite", id),
});

function texture(asset: Asset): string {
  return textureUrl(asset, assetVersion);
}

function activeLayer(): Layer | undefined {
  return project.layers.find((layer) => layer.id === layerId);
}

function activeAsset(): Asset | undefined {
  return project.assets.find((asset) => asset.id === assetId);
}

function notify(message: string, tone: "warning" | "info" = "warning"): void {
  feedback = { message, tone };
  updateChrome();
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function hasDraftInput(): boolean {
  return Array.from(inspectorBody.querySelectorAll<HTMLInputElement>("input[data-field]")).some((input) => input.value !== input.defaultValue && ["text", "number", "color"].includes(input.type));
}

function dirty(): boolean {
  return JSON.stringify(project) !== savedSignature || hasDraftInput();
}

const viewport = new Viewport({
  renderer,
  project: () => project,
  layer: () => {
    const base = activeLayer();
    if (!base) return undefined;
    const { evaluated, worlds } = worldLayers();
    const layer = evaluated.find((item) => item.id === base.id);
    const world = worlds.get(base.id);
    return layer && world ? { ...layer, position: world.position, rotation: world.rotation, visible: world.visible } as Layer : undefined;
  },
  sceneCamera: () => project.scene.camera,
  select: (id) => (id ? selectLayer(id) : deselect()),
  // The gizmo works in world space; convert back to the layer's local values (relative to its parent).
  edit: (change) => {
    const id = layerId;
    const { evaluated, worlds } = worldLayers();
    const current = evaluated.find((item) => item.id === id);
    const world = id ? worlds.get(id) : undefined;
    if (!id || !current || !world) return;
    const moved = { ...structuredClone(current), position: [...world.position], rotation: world.rotation } as Layer;
    change(moved);
    const local = toLocal(current.parent ? worlds.get(current.parent) : undefined, moved, current.follow === "character" ? project.scene.characterYaw : 0);
    edit((draft) => {
      const layer = draft.layers.find((item) => item.id === id);
      if (!layer) return;
      for (let i = 0; i < 3; i++) if (Math.abs(local.position[i] - current.position[i]) > 1e-9) layer.position[i] = local.position[i];
      if (Math.abs(local.rotation - current.rotation) > 1e-9) layer.rotation = Math.max(-36000, Math.min(36000, local.rotation));
      for (let i = 0; i < 2; i++) if (Math.abs(moved.size[i] - current.size[i]) > 1e-9) layer.size[i] = moved.size[i];
    }, true);
  },
  invalidate: () => { redraw = true; },
  playhead: () => playhead,
  worldPositions: () => new Map([...worldLayers().worlds].map(([id, world]) => [id, world.position])),
  togglePlaying,
});

// Debug / automation hook (used by the UI tests).
(window as unknown as { __viewport?: Viewport }).__viewport = viewport;
(window as unknown as { __editorState?: () => { ready: boolean; filePath: string | null } }).__editorState = () => ({ ready, filePath });

function updateChrome(): void {
  const changed = dirty();
  const status = byId("file-status");
  status.dataset.dirty = String(changed);
  status.textContent = busy ?? (changed ? "Unsaved changes" : filePath ? "Saved" : ready ? "Untitled" : "Connecting");
  byId("file-name").textContent = project.name;
  const pathLabel = byId("file-path");
  pathLabel.textContent = filePath ?? "Unsaved project";
  pathLabel.title = filePath ?? "";
  document.title = `${project.name} | Aura Particle Editor`;

  workspace.inert = !ready || busy !== null;
  for (const id of ["new-file", "open-file", "save-file", "save-as", "open-samples", "reload-file", "copy-file"]) {
    byId<HTMLButtonElement>(id).disabled = busy !== null;
  }

  const notice = byId("notice");
  const message = conflict ? "The project changed on disk. Reload it or save your edits as a copy." : feedback?.message ?? diskError;
  notice.hidden = !message;
  notice.dataset.tone = conflict ? "warning" : feedback?.tone ?? "warning";
  byId("notice-message").textContent = message ?? "";
  byId("reload-file").hidden = !conflict;
  byId("copy-file").hidden = !conflict;
  byId("dismiss-notice").hidden = conflict || !feedback;
}

function syncRenderer(): void {
  redraw = true;
  void renderer.setProject(project, texture).then(() => { redraw = true; }).catch((error) => notify(errorMessage(error)));
}

function showInspector(preservePosition = false): void {
  if (mode === "sheet" && !activeLayer()) mode = "properties";
  if (mode === "asset" && !activeAsset()) mode = "properties";
  pressed(byId("properties-tab"), mode === "properties" || mode === "asset");
  pressed(byId("sheet-tab"), mode === "sheet");
  pressed(byId("scene-tab"), mode === "scene");
  byId<HTMLButtonElement>("sheet-tab").disabled = !activeLayer();
  const layer = activeLayer();
  inspector.show(mode, layer && withTracks(layer, playhead), activeAsset(), preservePosition);
}

function updateViews(rebuildInspector: boolean, preservePosition = true): void {
  if (!activeLayer() && !noSelection) layerId = project.layers[0]?.id ?? null;
  if (!activeAsset()) assetId = null;
  library.update(project, layerId, mode === "asset" || inspectorLocked ? assetId : null);
  const valid = new Set(allKeys(project.layers).map(({ layer, track, key }) => refString({ layerId: layer.id, property: track.property, keyId: key.id })));
  if ([...keySelection].some((ref) => !valid.has(ref))) keySelection = new Set([...keySelection].filter((ref) => valid.has(ref)));
  timeline.update(project, layerId, previewTier);
  timeline.updateTime(playhead);
  timeline.updatePlaying(playing);
  graph.update(project, layerId);
  graph.updateTime(playhead);
  graph.syncToolbar();
  pressed(byId("grid-toggle"), project.scene.grid);
  pressed(byId("model-toggle"), project.scene.mannequin);
  pressed(byId("loop"), project.loop);
  byId("empty-preview").hidden = project.layers.length > 0;
  if (rebuildInspector) showInspector(preservePosition);
  inspector.updateTime(playhead, true);
  updateChrome();
}

function snapshot(): Snapshot {
  return { project, layerId, assetId, mode };
}

/**
 * Animated properties: with Rec on, a changed value becomes a key at the playhead (the base value is kept).
 * With Rec off, an animated property can only be changed where a key already exists.
 */
function captureAnimation(before: Project, draft: Project): void {
  let blocked = false;
  for (const layer of draft.layers) {
    const old = before.layers.find((item) => item.id === layer.id);
    if (!old) continue;
    for (const info of propertiesFor(layer.kind)) {
      const was = getProp(old, info.path), now = getProp(layer, info.path);
      if (was === undefined || now === undefined || Math.abs(was - now) < 1e-9) continue;
      const track = findTrack(layer, info.path);
      if (!rec && !track) continue;
      if (rec || keyAt(track, playhead)) {
        if (!track && playhead > 1 / 240) upsertKey(layer, info.path, 0, was);
        upsertKey(layer, info.path, playhead, now);
        timeline.expand(layer.id);
      } else blocked = true;
      setProp(layer, info.path, was);
    }
  }
  if (blocked) notify("That property is animated. Turn on Rec, or add a key at the playhead, to change it.", "info");
}

function setSelection(next: Set<string>): void {
  keySelection = next;
  timeline.update(project, layerId, previewTier);
  graph.update(project, layerId);
  graph.syncToolbar();
}

function refreshInspector(): void {
  const layer = activeLayer();
  if (mode !== "properties" || !layer || layer.tracks.length === 0 || inspectorBody.contains(document.activeElement)) return;
  lastInspectorRefresh = performance.now();
  showInspector(true);
}

function toggleKey(id: string, path: string): void {
  edit((draft) => {
    const layer = draft.layers.find((item) => item.id === id);
    if (!layer || !appliesTo(path, layer.kind)) return;
    const existing = keyAt(findTrack(layer, path), playhead);
    if (existing) removeKey(layer, path, existing.id);
    else upsertKey(layer, path, playhead, getProp(withTracks(layer, playhead), path) ?? 0);
  }, true);
  timeline.expand(id);
  timeline.update(project, layerId, previewTier);
}

const DEFAULT_KEYED = ["position.x", "position.y", "position.z", "size.w", "size.h", "rotation", "opacity"];
function addKeys(): void {
  const target = activeLayer();
  if (!target) return;
  edit((draft) => {
    const layer = draft.layers.find((item) => item.id === target.id);
    if (!layer) return;
    const evaluated = withTracks(layer, playhead);
    const paths = layer.tracks.length ? layer.tracks.map((track) => track.property) : DEFAULT_KEYED;
    for (const path of paths) upsertKey(layer, path, playhead, getProp(evaluated, path) ?? 0);
  }, true);
  timeline.expand(target.id);
  timeline.update(project, layerId, previewTier);
}

function setKeyModeForSelection(keyMode: KeyMode): void {
  if (keySelection.size) edit((draft) => setKeyMode(draft.layers, keySelection, keyMode), true);
}
function deleteSelectedKeys(): void {
  if (!keySelection.size) return;
  const refs = new Set(keySelection);
  edit((draft) => { deleteKeys(draft.layers, refs); }, true);
  setSelection(new Set());
}
function copyKeysToClipboard(): void { clipboard = copyKeys(project.layers, keySelection); }
function pasteKeysFromClipboard(): void {
  if (!clipboard.length) return;
  const sources = new Set(clipboard.map((entry) => entry.layerId));
  const target = sources.size === 1 && layerId ? layerId : undefined;
  let pasted: string[] = [];
  edit((draft) => { pasted = pasteKeys(draft.layers, clipboard, playhead, target); }, true);
  if (pasted.length) setSelection(new Set(pasted));
}
function jumpKey(direction: 1 | -1): void {
  const time = nearestKeyTime(project.layers, playhead, direction, layerId ?? undefined);
  if (time !== undefined) seek(time);
}
function step(direction: 1 | -1): void { seek(playhead + (direction * 1) / (config.fps || 30)); }

function setRec(on: boolean): void {
  rec = on;
  pressed(byId("rec-toggle"), on);
  byId("bottom").classList.toggle("rec", on);
  byId("viewport").classList.toggle("rec", on);
}

function edit(change: ProjectEdit, rebuildInspector = false): boolean {
  if (!ready) return false;
  const before = snapshot();
  const draft = structuredClone(project);
  change(draft);
  captureAnimation(before.project, draft);
  let parsed: Project;
  try {
    parsed = parseProject(draft);
  } catch (error) {
    notify(errorMessage(error));
    return false;
  }
  if (JSON.stringify(parsed) === JSON.stringify(project)) return true;
  if (!transaction || !transaction.pushed) {
    undoStack.push(before);
    if (undoStack.length > 45) undoStack.shift();
    if (transaction) transaction.pushed = true;
  }
  redoStack.length = 0;
  project = parsed;
  const nextCamera = project.scene.camera;
  const oldCamera = before.project.scene.camera;
  if (nextCamera.yaw !== oldCamera.yaw || nextCamera.pitch !== oldCamera.pitch || nextCamera.zoom !== oldCamera.zoom) viewport.resetCamera();
  playhead = clamp(playhead, 0, project.duration);
  syncRenderer();
  updateViews(rebuildInspector);
  return true;
}

function restoreHistory(from: Snapshot[], to: Snapshot[]): void {
  const entry = from.pop();
  if (!entry) return;
  to.push(snapshot());
  const before = project.scene.camera;
  ({ project, layerId, assetId, mode } = entry);
  playhead = clamp(playhead, 0, project.duration);
  // Undo / redo never touch the editor view; only an undone Scene > Camera edit shows its camera again.
  const after = project.scene.camera;
  if (before.yaw !== after.yaw || before.pitch !== after.pitch || before.zoom !== after.zoom) viewport.resetCamera();
  syncRenderer();
  updateViews(true);
}

function selectLayer(id: string, nextMode: InspectorMode = mode === "sheet" ? "sheet" : "properties"): void {
  noSelection = false;
  if (layerId === id && mode === nextMode) return;
  layerId = id;
  mode = nextMode;
  updateViews(true, false);
}

function deselect(): void {
  noSelection = true;
  layerId = null;
  if (mode === "sheet") mode = "properties";
  updateViews(true, false);
  redraw = true;
}

function selectAsset(id: string): void {
  if (mode === "asset" && assetId === id) return;
  assetId = id;
  if (inspectorLocked && activeLayer() && mode !== "asset") {
    library.update(project, layerId, assetId);
    return;
  }
  mode = "asset";
  updateViews(true, false);
}

function renameLayer(id: string): void {
  selectLayer(id, "properties");
  inspector.renameLayer();
}

function toggleLayer(id: string, solo = false): void {
  edit((draft) => {
    const layer = draft.layers.find((item) => item.id === id);
    if (!layer) return;
    if (!solo) { layer.visible = !layer.visible; return; }
    // Alt+click solos the layer; Alt+click again on the soloed layer shows everything.
    const alone = layer.visible && draft.layers.every((item) => item.id === id || !item.visible);
    for (const item of draft.layers) item.visible = alone || item.id === id;
  }, mode === "properties");
}

function worldLayers(): { evaluated: Layer[]; worlds: ReturnType<typeof computeWorlds> } {
  const evaluated = project.layers.map((layer) => withTracks(layer, playhead));
  return { evaluated, worlds: computeWorlds(evaluated, project.scene.characterYaw) };
}

function layerCommand(name: string, id: string | null): void {
  const [verb, argument] = name.split(":");
  if (verb === "add" || verb === "child") {
    addLayer(argument as Layer["kind"] | "group", undefined, verb === "child" ? id : null);
    return;
  }
  if (!id) return;
  if (name === "rename") renameLayer(id);
  else if (name === "duplicate") duplicateLayer();
  else if (name === "toggle") toggleLayer(id, false);
  else if (name === "solo") toggleLayer(id, true);
  else if (name === "frame") viewport.frame();
  else if (name === "up") moveLayer(-1);
  else if (name === "down") moveLayer(1);
  else if (name === "unparent") reparentLayer(id, null, null);
  else if (name === "delete") deleteLayer();
}

function reparentLayer(id: string, parent: string | null, before: string | null): void {
  const { worlds } = worldLayers();
  let moved = false;
  edit((draft) => { moved = reparent(draft.layers, id, parent, before, worlds, project.scene.characterYaw); }, true);
  if (!moved) { notify("A layer cannot become its own child.", "info"); return; }
  if (parent) library.reveal(project, parent);
  updateViews(false);
}

function addLayer(kind: Layer["kind"] | "group", textureId = assetId ?? project.assets[0]?.id ?? null, parent: string | null = null): void {
  const group = kind === "group";
  const layer = group ? createLayer("sprite", null) : createLayer(kind, textureId);
  if (group) { layer.name = "Group"; layer.size = [1, 1]; }
  layer.timing.duration = project.duration;
  if (parent) { layer.parent = parent; layer.position = [0, 0, 0]; }
  if (!edit((draft) => { draft.layers.push(layer); })) return;
  if (parent) library.reveal(project, parent);
  if (project.layers.length === 1 && playhead === 0) seek(Math.min(0.4, project.duration / 2));
  library.show("layers");
  selectLayer(layer.id, "properties");
}

function moveLayer(direction: -1 | 1): void {
  const layer = activeLayer();
  if (!layer) return;
  const siblings = childrenOf(project.layers, layer.parent ?? null);
  const other = siblings[siblings.findIndex((item) => item.id === layer.id) + direction];
  if (!other) return;
  edit((draft) => {
    const a = draft.layers.findIndex((item) => item.id === layer.id), b = draft.layers.findIndex((item) => item.id === other.id);
    [draft.layers[a], draft.layers[b]] = [draft.layers[b], draft.layers[a]];
  });
}

function duplicateLayer(): void {
  const layer = activeLayer();
  if (!layer) return;
  const copies = cloneSubtree(project.layers, layer.id);
  const index = project.layers.indexOf(layer);
  if (edit((draft) => { draft.layers.splice(index + 1, 0, ...copies); })) selectLayer(copies[0].id, "properties");
}

function deleteLayer(): void {
  const index = project.layers.findIndex((layer) => layer.id === layerId);
  if (index < 0 || !layerId) return;
  // Deleting a layer deletes its children too.
  const doomed = new Set([layerId, ...descendants(project.layers, layerId)]);
  if (edit((draft) => { draft.layers = draft.layers.filter((item) => !doomed.has(item.id)); }, true)) {
    const next = project.layers[Math.min(index, project.layers.length - 1)];
    if (next) selectLayer(next.id, "properties");
  }
}

function seek(time: number): void {
  playing = false;
  playhead = clamp(time, 0, project.duration);
  timeline.updateTime(playhead);
  timeline.updatePlaying(playing);
  inspector.updateTime(playhead);
  graph.updateTime(playhead);
  refreshInspector();
  redraw = true;
}

function togglePlaying(): void {
  if (playhead >= project.duration) playhead = 0;
  playing = !playing;
  timeline.updatePlaying(playing);
  timeline.updateTime(playhead);
  inspector.updateTime(playhead);
  graph.updateTime(playhead);
  refreshInspector();
  redraw = true;
}

function acceptFile(next: FileState, behavior: "open" | "save" | "reload"): void {
  project = parseProject(next.project);
  savedSignature = JSON.stringify(project);
  if (behavior !== "save" || filePath !== next.path) {
    undoStack.length = 0;
    redoStack.length = 0;
  }
  filePath = next.path;
  rememberFile(next.path);
  revision = next.revision;
  assetVersion = next.assetVersion;
  diskError = next.error;
  conflict = false;
  feedback = undefined;
  lastAssetError = undefined;
  ready = true;
  if (behavior === "open") hub.hide();
  if (behavior === "open") {
    layerId = project.layers[0]?.id ?? null;
    assetId = null;
    mode = layerId ? "properties" : "scene";
    library.show("layers");
    playhead = layerId ? Math.min(0.4, project.duration / 2) : 0;
    playing = layerId !== null && !reducedMotion.matches;
  } else {
    playhead = Math.min(playhead, project.duration);
  }
  if (behavior !== "save") { viewport.resetCamera(); viewport.pan = [0, 0, 0]; }
  syncRenderer();
  updateViews(true, behavior !== "open");
}

function settleInput(): void {
  if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
}

function confirmReplacement(): boolean {
  settleInput();
  return !dirty() || window.confirm("Discard the unsaved changes to this project?");
}

async function fileOperation<T>(label: string, operation: () => Promise<T>, accept: (result: T) => void): Promise<void> {
  if (busy) return;
  busy = label;
  updateChrome();
  try {
    accept(await operation());
  } catch (error) {
    if (error instanceof ApiError && error.status === 409 && filePath) conflict = true;
    notify(errorMessage(error));
  } finally {
    busy = null;
    updateChrome();
    if (queuedEvent) {
      queuedEvent = false;
      const version = eventVersion;
      void request<FileState>("/api/session").then((state) => {
        if (eventVersion === version) receiveState(state);
      }).catch((error) => notify(errorMessage(error)));
    }
  }
}

// ---- project history (stored by the server in a file in the user profile) ----
let recent: RecentEntry[] = [];
const LEGACY_KEY = "aura-particle-editor.recent";
function applyRecent(list: RecentEntry[]): void { recent = list; renderRecent(); hub.setRecent(list); }
function updateRecent(action: string, path?: string, paths?: string[]): void {
  void request<RecentEntry[]>("/api/recent", { action, path, paths }).then(applyRecent).catch(() => undefined);
}
function rememberFile(path: string | null): void { if (path) updateRecent("add", path); }
function forgetFile(path: string): void { updateRecent("remove", path); }

function renderRecent(): void {
  const menu = byId("recent-menu");
  const rows: HTMLElement[] = recent.filter((entry) => entry.exists).slice(0, 10).map((entry) => {
    const item = button("", () => openRecent(entry.path), "menu-item");
    item.title = entry.path;
    item.append(element("span", "menu-lbl", entry.name));
    return item;
  });
  if (!rows.length) rows.push(element("div", "menu-empty", "No recent projects"));
  else rows.push(element("div", "menu-sep"), button("Clear recent", () => updateRecent("clear"), "menu-item"));
  menu.replaceChildren(...rows);
}

function openRecent(path: string): void {
  if (busy || !confirmReplacement()) return;
  void fileOperation("Opening project", async () => {
    try {
      return await request<FileState | null>("/api/open", { path });
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) forgetFile(path); // the file is gone
      throw error;
    }
  }, (next) => {
    if (next) acceptFile(next, "open");
  });
}

/** Load the history; on first run, bring over the list the old versions kept in browser storage. */
async function loadHistory(): Promise<void> {
  try {
    const old = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? "[]") as unknown;
    if (Array.isArray(old) && old.length) {
      applyRecent(await request<RecentEntry[]>("/api/recent", { action: "merge", paths: old.filter((item) => typeof item === "string") }));
      localStorage.removeItem(LEGACY_KEY);
      return;
    }
  } catch { /* storage unavailable */ }
  applyRecent(await request<RecentEntry[]>("/api/recent"));
}

function replaceFile(route: string, label: string, body: object = {}): void {
  if (busy || !confirmReplacement()) return;
  void fileOperation(label, () => request<FileState | null>(route, body), (next) => {
    if (next) acceptFile(next, "open");
  });
}

function save(saveAs = false): void {
  if (busy || !ready) return;
  settleInput();
  if (conflict && !saveAs) {
    updateChrome();
    return;
  }
  void fileOperation("Saving", () => request<FileState | null>("/api/save", { project, revision, saveAs }), (next) => {
    if (next) acceptFile(next, "save");
  });
}

function reloadFromDisk(): void {
  if (busy || !filePath || !confirmReplacement()) return;
  void fileOperation("Reloading", () => request<FileState>("/api/open", { path: filePath }), (next) => acceptFile(next, "reload"));
}

function importTexture(targetLayerId?: string): void {
  if (busy) return;
  void fileOperation("Importing texture", () => request<{ asset: Asset } | null>("/api/import", {}), (result) => {
    if (!result) return;
    const existing = project.assets.find((asset) => asset.path === result.asset.path);
    const imported = existing ?? result.asset;
    if (!edit((draft) => {
      if (!existing) draft.assets.push(imported);
      const target = draft.layers.find((layer) => layer.id === targetLayerId);
      if (target) target.assetId = imported.id;
    }, targetLayerId !== undefined)) return;
    if (targetLayerId === undefined) {
      library.show("assets");
      selectAsset(imported.id);
    }
  });
}

async function showExamples(): Promise<void> {
  if (busy || samplesDialog.open) return;
  const sampleList = byId("sample-list");
  sampleList.replaceChildren(element("p", "asset-info", "Loading examples"));
  samplesDialog.showModal();
  try {
    const samples = await request<Sample[]>("/api/samples");
    const items = samples.map((sample) => button(sample.name, () => {
      samplesDialog.close();
      replaceFile("/api/sample", "Opening example", { id: sample.id });
    }));
    sampleList.replaceChildren(...(items.length ? items : [element("p", "asset-info", "No examples found in this workspace.")]));
  } catch (error) {
    sampleList.replaceChildren(element("p", "asset-info", errorMessage(error)));
  }
}

function receiveState(next: FileState): void {
  if (busy) {
    queuedEvent = true;
    return;
  }
  if (!ready) {
    acceptFile(next, "open");
    return;
  }
  diskError = next.error;
  if (next.path !== filePath || next.revision !== revision) {
    if (!dirty()) {
      acceptFile(next, "reload");
      notify("Reloaded changes from disk.", "info");
      return;
    }
    conflict = true;
  }
  if (next.assetVersion !== assetVersion && next.path === filePath) {
    assetVersion = next.assetVersion;
    lastAssetError = undefined;
    syncRenderer();
    library.updateAssets(project.assets, mode === "asset" ? assetId : null);
    if (!hasDraftInput()) showInspector(true);
  }
  updateChrome();
}

function liveStatus(connected: boolean, label: string): void {
  const status = byId("live-status");
  status.dataset.live = String(connected);
  status.textContent = label;
}

function on(id: string, action: () => void): void {
  byId(id).addEventListener("click", action);
}

on("new-file", () => replaceFile("/api/new", "Creating project"));
on("open-file", () => replaceFile("/api/open", "Opening project"));
on("save-file", () => save());
on("save-as", () => save(true));
on("open-hub", () => hub.show(ready));
on("open-samples", () => void showExamples());
on("first-sample", () => void showExamples());
on("reload-file", reloadFromDisk);
on("copy-file", () => save(true));
on("dismiss-notice", () => { feedback = undefined; updateChrome(); });
on("first-layer", () => addLayer("sprite"));
on("raise-layer", () => moveLayer(-1));
on("lower-layer", () => moveLayer(1));
on("duplicate-layer", duplicateLayer);
on("delete-layer", deleteLayer);
on("import-png", () => importTexture());
on("properties-tab", () => { mode = "properties"; updateViews(true, false); });
on("sheet-tab", () => { mode = "sheet"; updateViews(true, false); });
on("scene-tab", () => { mode = "scene"; updateViews(true, false); });
on("play", togglePlaying);
on("rec-toggle", () => setRec(!rec));
on("add-key", addKeys);
on("prev-key", () => jumpKey(-1));
on("next-key", () => jumpKey(1));
on("step-back", () => step(-1));
on("step-fwd", () => step(1));
on("copy-keys", copyKeysToClipboard);
on("paste-keys", pasteKeysFromClipboard);
on("delete-keys", deleteSelectedKeys);
byId<HTMLSelectElement>("snap-fps").addEventListener("change", () => { config.fps = Number(byId<HTMLSelectElement>("snap-fps").value); });
document.getElementById("bottom")?.addEventListener("pointerdown", () => { keysFocus = true; }, true);
document.getElementById("left")?.addEventListener("pointerdown", () => { keysFocus = false; }, true);
document.getElementById("viewport")?.addEventListener("pointerdown", () => { keysFocus = false; }, true);
onDock((tab) => { graph.setVisible(tab === "graph"); keysFocus = tab !== "assets"; });
hydrateIcons();
renderRecent();
initVideoExport({
  project: () => project,
  texture,
  camera: () => viewport.current(),
  pan: () => viewport.pan,
  tier: () => previewTier,
  viewportSize: () => ({ width: canvas.clientWidth, height: canvas.clientHeight }),
});
on("rewind", () => seek(0));
on("loop", () => edit((draft) => { draft.loop = !draft.loop; }, mode === "scene"));
on("grid-toggle", () => edit((draft) => { draft.scene.grid = !draft.scene.grid; }, mode === "scene"));
on("model-toggle", () => edit((draft) => { draft.scene.mannequin = !draft.scene.mannequin; }, mode === "scene"));
on("inspector-lock", () => { inspectorLocked = !inspectorLocked; pressed(byId("inspector-lock"), inspectorLocked); });
window.addEventListener("scrub-start", () => { transaction = { pushed: false }; });
window.addEventListener("scrub-end", () => { transaction = null; });

layerMenu.addEventListener("change", () => {
  const { value } = layerMenu;
  layerMenu.value = "";
  if (value === "sprite" || value === "emitter" || value === "ribbon" || value === "group") addLayer(value);
  else if (value.startsWith("child:") && layerId) addLayer(value.slice(6) as Layer["kind"] | "group", undefined, layerId);
});
tierMenu.addEventListener("change", () => {
  previewTier = Number(tierMenu.value) as Tier;
  timeline.update(project, layerId, previewTier);
  redraw = true;
});
inspectorBody.addEventListener("input", updateChrome);
inspectorBody.addEventListener("change", updateChrome);

new ResizeObserver(() => { redraw = true; inspector.updateTime(playhead, true); }).observe(canvas);

window.addEventListener("beforeunload", (event) => {
  if (!dirty()) return;
  event.preventDefault();
  event.returnValue = "";
});
window.addEventListener("keydown", (event) => {
  if (!ready || busy || samplesDialog.open || event.defaultPrevented) return;
  const key = keyName(event);
  const modifier = event.ctrlKey || event.metaKey;
  const control = event.target instanceof Element && event.target.closest("input, select, textarea, [contenteditable='true']");
  // Ctrl+Z / Y belong to the text box only while it holds an uncommitted edit; otherwise they undo the project.
  const field = event.target instanceof Element ? event.target.closest("input, textarea, [contenteditable='true']") : null;
  const editing = field instanceof HTMLTextAreaElement || (field instanceof HTMLElement && field.isContentEditable)
    || (field instanceof HTMLInputElement && !["checkbox", "color", "range", "button"].includes(field.type) && field.value !== field.defaultValue);
  let action: (() => void) | undefined;
  if (modifier && key === "s") action = () => save(event.shiftKey);
  else if (modifier && key === "o") action = () => replaceFile("/api/open", "Opening project");
  else if (modifier && key === "n") action = () => replaceFile("/api/new", "Creating project");
  else if (!control && modifier && key === "d") action = duplicateLayer;
  else if (!editing && modifier && key === "z") action = () => { (document.activeElement as HTMLElement | null)?.blur?.(); event.shiftKey ? restoreHistory(redoStack, undoStack) : restoreHistory(undoStack, redoStack); };
  else if (!editing && modifier && key === "y") action = () => { (document.activeElement as HTMLElement | null)?.blur?.(); restoreHistory(redoStack, undoStack); };
  else if (!control && !modifier && key === "delete") action = keysFocus && keySelection.size ? deleteSelectedKeys : deleteLayer;
  else if (!control && modifier && key === "c" && keysFocus && keySelection.size) action = copyKeysToClipboard;
  else if (!control && modifier && key === "v" && keysFocus && clipboard.length) action = pasteKeysFromClipboard;
  else if (!control && !modifier && key === "k") action = addKeys;
  else if (!control && !modifier && key === ",") action = () => step(-1);
  else if (!control && !modifier && key === ".") action = () => step(1);
  else if (!control && !modifier && key === "[") action = () => jumpKey(-1);
  else if (!control && !modifier && key === "]") action = () => jumpKey(1);
  else if (!control && !modifier && key === "f2" && layerId) action = () => { if (layerId) renameLayer(layerId); };
  else if (!control && !modifier && event.shiftKey && key === "r") action = () => { seek(0); if (!playing) togglePlaying(); };
  else if (!control && !modifier && key === "home") action = () => seek(0);
  if (action) {
    event.preventDefault();
    action();
  }
});

let lastTick = 0;
function tick(now: number): void {
  if (viewport.step(now)) redraw = true;
  if (playing && lastTick) {
    playhead += Math.min(0.1, (now - lastTick) / 1000) * Number(speedMenu.value);
    if (playhead > project.duration) {
      if (project.loop) playhead %= project.duration;
      else seek(project.duration);
    }
    timeline.updateTime(playhead);
    inspector.updateTime(playhead);
    graph.updateTime(playhead);
    if (now - lastInspectorRefresh > 140) refreshInspector();
    redraw = true;
  }
  if (redraw) {
    redraw = false;
    renderer.render(playhead, previewTier, viewport.camera);
    viewport.draw();
  }
  lastTick = now;
  requestAnimationFrame(tick);
}

async function boot(): Promise<void> {
  updateChrome();
  requestAnimationFrame(tick);
  try {
    acceptFile(await request<FileState>("/api/session"), "open");
    await loadHistory();
    if (!filePath) hub.show(false); // nothing was launched with a file: start at the Project Hub
  } catch (error) {
    notify(errorMessage(error));
  }
  const events = new EventSource(eventsUrl());
  events.addEventListener("open", () => liveStatus(true, "Live reload"));
  events.addEventListener("error", () => liveStatus(false, "Live reload disconnected"));
  events.addEventListener("message", (event) => {
    eventVersion += 1;
    try {
      receiveState(JSON.parse(event.data) as FileState);
    } catch (error) {
      notify(errorMessage(error));
    }
  });
}

void boot();
