import { childrenOf, descendants, flatten } from "../hierarchy.js";
import type { Row } from "../hierarchy.js";
import type { Asset, Layer, Project } from "../model.js";
import { button, byId, element, pressed } from "./dom.js";
import { showMenu } from "./contextmenu.js";
import type { MenuItem } from "./contextmenu.js";
import { icon } from "./icons.js";
import { showDock } from "./layout.js";

interface Actions {
  selectLayer: (id: string) => void;
  selectAsset: (id: string) => void;
  toggleLayer: (id: string, solo: boolean) => void;
  renameLayer: (id: string) => void;
  reparent: (id: string, parent: string | null, before: string | null) => void;
  command: (name: string, id: string | null) => void;
  texture: (asset: Asset) => string;
}

const kinds = { sprite: "Sprite", emitter: "Emitter", ribbon: "Ribbon" };

export class Library {
  private readonly layerList = byId("layer-list");
  private readonly assetList = byId("asset-list");
  private readonly layerCount = byId("layer-count");
  private readonly assetCount = byId("asset-count");
  private readonly search = byId<HTMLInputElement>("layer-search");
  private readonly collapsed = new Set<string>();
  private dragging: string | null = null;
  private last: { project: Project; layerId: string | null } | null = null;

  constructor(private readonly actions: Actions) {
    this.search.addEventListener("input", () => this.applyFilter());
    this.layerList.addEventListener("contextmenu", (event) => {
      if (event.target !== this.layerList && !(event.target as Element).classList.contains("library-empty")) return;
      event.preventDefault();
      showMenu(event.clientX, event.clientY, this.addItems(null));
    });
    // Dropping on empty space moves the layer to the top level, last.
    this.layerList.addEventListener("dragover", (event) => { if (this.dragging && event.target === this.layerList) event.preventDefault(); });
    this.layerList.addEventListener("drop", (event) => {
      if (this.dragging && event.target === this.layerList) { event.preventDefault(); this.actions.reparent(this.dragging, null, null); }
    });
  }

  private addItems(parent: string | null): MenuItem[] {
    const prefix = parent ? "child" : "add";
    return [
      { label: parent ? "Add child sprite" : "Add sprite", run: () => this.actions.command(`${prefix}:sprite`, parent) },
      { label: parent ? "Add child emitter" : "Add emitter", run: () => this.actions.command(`${prefix}:emitter`, parent) },
      { label: parent ? "Add child ribbon" : "Add ribbon", run: () => this.actions.command(`${prefix}:ribbon`, parent) },
      { label: parent ? "Add child group" : "Add group", run: () => this.actions.command(`${prefix}:group`, parent) },
    ];
  }

  private layerMenu(event: MouseEvent, layer: Layer): void {
    event.preventDefault();
    this.actions.selectLayer(layer.id);
    const project = this.last?.project;
    const kids = project ? descendants(project.layers, layer.id) : new Set<string>();
    const siblings = project ? childrenOf(project.layers, layer.parent ?? null) : [];
    const at = siblings.findIndex((item) => item.id === layer.id);
    const run = (name: string) => () => this.actions.command(name, layer.id);
    const items: MenuItem[] = [
      ...this.addItems(layer.id),
      { separator: true },
      { label: "Rename", hint: "F2", run: run("rename") },
      { label: "Duplicate", hint: "Ctrl+D", run: run("duplicate") },
      { label: layer.visible ? "Hide" : "Show", run: run("toggle") },
      { label: "Solo", hint: "Alt+Click eye", run: run("solo") },
      { label: "Frame in viewport", hint: "F", run: run("frame") },
      { separator: true },
      { label: "Move up", disabled: at <= 0, run: run("up") },
      { label: "Move down", disabled: at < 0 || at === siblings.length - 1, run: run("down") },
      { label: "Move to top level", disabled: !layer.parent, run: run("unparent") },
    ];
    if (kids.size) {
      items.push({ separator: true },
        { label: "Expand all children", run: () => { for (const id of [layer.id, ...kids]) this.collapsed.delete(id); this.refresh(); } },
        { label: "Collapse all children", run: () => { for (const id of [layer.id, ...kids]) this.collapsed.add(id); this.refresh(); } });
    }
    items.push({ separator: true }, { label: kids.size ? "Delete with children" : "Delete", hint: "Del", danger: true, run: run("delete") });
    showMenu(event.clientX, event.clientY, items);
  }

  private refresh(): void {
    if (this.last) this.update(this.last.project, this.last.layerId, null);
  }

  private applyFilter(): void {
    const query = this.search.value.trim().toLowerCase();
    for (const row of this.layerList.querySelectorAll<HTMLElement>(".layer-row")) {
      row.hidden = query !== "" && !(row.textContent ?? "").toLowerCase().includes(query);
    }
  }

  show(tab: "layers" | "assets"): void {
    if (tab === "assets") showDock("assets");
  }

  /** Make sure a layer is visible in the tree (expand its ancestors). */
  reveal(project: Project, id: string): void {
    for (let layer = project.layers.find((item) => item.id === id); layer?.parent; layer = project.layers.find((item) => item.id === layer!.parent)) this.collapsed.delete(layer.parent);
  }

  update(project: Project, layerId: string | null, assetId: string | null): void {
    this.last = { project, layerId };
    const focus = document.activeElement;
    const key = focus instanceof HTMLElement ? focus.dataset.libraryControl : undefined;
    const rows = flatten(project.layers, this.collapsed);
    const byId_ = new Map(project.layers.map((layer) => [layer.id, layer]));
    const items = rows.map((row) => this.layerItem(row, row.layer.id === layerId, byId_));
    this.layerList.replaceChildren(...(items.length ? items : [element("li", "library-empty", "No layers")]));
    this.layerCount.textContent = String(project.layers.length);
    this.applyFilter();
    const layer = project.layers.find((item) => item.id === layerId);
    const siblings = layer ? childrenOf(project.layers, layer.parent ?? null) : [];
    const at = siblings.findIndex((item) => item.id === layerId);
    byId<HTMLButtonElement>("raise-layer").disabled = !layer || at <= 0;
    byId<HTMLButtonElement>("lower-layer").disabled = !layer || at === siblings.length - 1;
    byId<HTMLButtonElement>("duplicate-layer").disabled = !layer;
    byId<HTMLButtonElement>("delete-layer").disabled = !layer;
    this.updateAssets(project.assets, assetId);

    if (key) document.querySelector<HTMLElement>(`[data-library-control="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
  }

  updateAssets(assets: Asset[], assetId: string | null): void {
    const rows = assets.map((asset) => this.assetItem(asset, asset.id === assetId));
    this.assetList.replaceChildren(...(rows.length ? rows : [element("li", "library-empty", "No textures imported")]));
    this.assetCount.textContent = rows.length ? String(rows.length) : "";
  }

  private details(name: string, subtitle: string): HTMLElement {
    const result = element("span", "item-details");
    result.append(element("span", "item-name", name), element("span", "item-subtitle", subtitle));
    return result;
  }

  private layerItem(row: Row, selected: boolean, byId_: Map<string, Layer>): HTMLElement {
    const { layer, depth, hasChildren } = row;
    const item = element("li", "layer-row");
    item.dataset.kind = layer.kind;
    let shown = layer.visible;
    for (let parent = layer.parent ? byId_.get(layer.parent) : undefined, guard = 0; parent && guard < 64; parent = parent.parent ? byId_.get(parent.parent) : undefined, guard++) shown &&= parent.visible;
    item.dataset.visible = String(shown);
    item.dataset.selected = String(selected);
    item.dataset.id = layer.id;
    item.draggable = true;
    item.style.setProperty("--depth", String(depth));

    const fold = button("", () => {
      if (this.collapsed.has(layer.id)) this.collapsed.delete(layer.id); else this.collapsed.add(layer.id);
      if (this.last) this.update(this.last.project, this.last.layerId, null);
    }, "tree-fold");
    fold.tabIndex = -1;
    if (hasChildren) fold.append(icon(this.collapsed.has(layer.id) ? "LuChevronRight" : "LuChevronDown", 12));
    fold.disabled = !hasChildren;
    fold.setAttribute("aria-label", "Expand or collapse children");

    const group = layer.kind === "sprite" && layer.assetId === null && hasChildren;
    const main = button("", () => this.actions.selectLayer(layer.id), "item-main");
    main.dataset.libraryControl = `layer:${layer.id}`;
    pressed(main, selected);
    main.title = layer.name;
    main.append(element("span", "kind-mark"), this.details(layer.name, layer.assetId === null && layer.kind === "sprite" ? (group ? "Group" : "Empty") : `${kinds[layer.kind]} / Tier ${layer.tier}`));
    main.addEventListener("dblclick", () => this.actions.renameLayer(layer.id));

    const visibility = button("", () => undefined, "visibility");
    visibility.replaceChildren(icon(layer.visible ? "LuEye" : "LuEyeOff", 14));
    visibility.addEventListener("click", (event) => this.actions.toggleLayer(layer.id, event.altKey));
    visibility.dataset.libraryControl = `visibility:${layer.id}`;
    visibility.title = "Show or hide (Alt+click: solo)";
    pressed(visibility, layer.visible);
    visibility.setAttribute("aria-label", `${layer.visible ? "Hide" : "Show"} ${layer.name}`);
    item.append(fold, main, visibility);
    this.enableDrag(item, layer);
    item.addEventListener("contextmenu", (event) => this.layerMenu(event, layer));
    return item;
  }

  private enableDrag(item: HTMLElement, layer: Layer): void {
    const clear = (): void => item.classList.remove("drop-before", "drop-after", "drop-into");
    item.addEventListener("dragstart", (event) => {
      this.dragging = layer.id;
      event.dataTransfer?.setData("text/plain", layer.id);
      if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
    });
    item.addEventListener("dragend", () => {
      this.dragging = null;
      for (const row of this.layerList.querySelectorAll(".drop-before, .drop-after, .drop-into")) row.classList.remove("drop-before", "drop-after", "drop-into");
    });
    const zone = (event: DragEvent): "before" | "after" | "into" => {
      const box = item.getBoundingClientRect();
      const y = (event.clientY - box.top) / box.height;
      return y < 0.28 ? "before" : y > 0.72 ? "after" : "into";
    };
    const allowed = (): boolean => {
      if (!this.dragging || this.dragging === layer.id || !this.last) return false;
      // Never drop a layer into its own subtree.
      return !descendants(this.last.project.layers, this.dragging).has(layer.id);
    };
    item.addEventListener("dragover", (event) => {
      if (!allowed()) return;
      event.preventDefault();
      clear();
      item.classList.add(`drop-${zone(event)}`);
    });
    item.addEventListener("dragleave", clear);
    item.addEventListener("drop", (event) => {
      if (!allowed() || !this.dragging || !this.last) return;
      event.preventDefault();
      const where = zone(event);
      const dragId = this.dragging;
      clear();
      const layers = this.last.project.layers;
      if (where === "into") { this.actions.reparent(dragId, layer.id, null); return; }
      if (where === "before") { this.actions.reparent(dragId, layer.parent ?? null, layer.id); return; }
      const rest = childrenOf(layers, layer.parent ?? null).filter((sibling) => sibling.id !== dragId);
      const next = rest[rest.findIndex((sibling) => sibling.id === layer.id) + 1];
      this.actions.reparent(dragId, layer.parent ?? null, next?.id ?? null);
    });
  }

  private assetItem(asset: Asset, selected: boolean): HTMLElement {
    const row = element("li", "asset-row");
    row.dataset.selected = String(selected);
    const main = button("", () => this.actions.selectAsset(asset.id), "item-main");
    main.dataset.libraryControl = `asset:${asset.id}`;
    main.title = asset.path;
    pressed(main, selected);

    const image = element("img", "asset-thumb");
    image.alt = "";
    image.loading = "lazy";
    image.src = this.actions.texture(asset);
    image.addEventListener("error", () => { image.hidden = true; });
    main.append(image, this.details(asset.name, asset.matte === "luma" ? "Luma matte" : "PNG alpha"));
    row.append(main);
    return row;
  }
}
