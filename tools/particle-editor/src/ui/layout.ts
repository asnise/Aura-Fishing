import { byId, clamp, pressed } from "./dom.js";

// Resizable 4-panel layout: sizes live in CSS variables on #workspace and persist in localStorage.
const limits = { left: [140, 520, 250], right: [220, 640, 320], dock: [80, 700, 250] } as const;
type Split = keyof typeof limits;
const workspace = byId("editor");
const storeKey = "aura-particle-editor.layout";

function load(): { sizes: Partial<Record<Split, number>>; hidden: Split[] } {
  try { return { sizes: {}, hidden: [], ...JSON.parse(localStorage.getItem(storeKey) ?? "{}") }; } catch { return { sizes: {}, hidden: [] }; }
}
const state = load();
function save(): void {
  try { localStorage.setItem(storeKey, JSON.stringify(state)); } catch { /* storage unavailable */ }
}
function apply(): void {
  for (const key of Object.keys(limits) as Split[]) workspace.style.setProperty(`--${key}`, `${state.sizes[key] ?? limits[key][2]}px`);
  workspace.dataset.hide = state.hidden.join(" ");
  document.querySelectorAll<HTMLElement>("[data-panel]").forEach((toggle) => pressed(toggle, !state.hidden.includes(toggle.dataset.panel as Split)));
  window.dispatchEvent(new Event("resize"));
}

// Window-level pointer listeners keep the drag alive over the canvas, other panels and outside the window edge.
function maxSize(key: Split): number {
  const other = key === "left" ? state.sizes.right ?? limits.right[2] : state.sizes.left ?? limits.left[2];
  if (key === "dock") return Math.min(limits.dock[1], Math.round(window.innerHeight * 0.7));
  return Math.max(limits[key][0], Math.min(limits[key][1], window.innerWidth - other - 340));
}

for (const handle of document.querySelectorAll<HTMLElement>(".split")) {
  const key = handle.dataset.split as Split;
  handle.addEventListener("dblclick", () => { delete state.sizes[key]; save(); apply(); });
  handle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    try { handle.setPointerCapture(event.pointerId); } catch { /* window listeners still receive the drag */ }
    const horizontal = key !== "dock";
    const start = horizontal ? event.clientX : event.clientY;
    const origin = state.sizes[key] ?? limits[key][2];
    const direction = key === "left" ? 1 : -1;
    handle.classList.add("dragging");
    document.body.classList.add("resizing", horizontal ? "col" : "row");
    const move = (next: PointerEvent): void => {
      const delta = ((horizontal ? next.clientX : next.clientY) - start) * direction;
      state.sizes[key] = clamp(origin + delta, limits[key][0], maxSize(key));
      apply();
    };
    const stop = (): void => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      handle.classList.remove("dragging");
      document.body.classList.remove("resizing", "col", "row");
      save();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  });
}

for (const toggle of document.querySelectorAll<HTMLElement>("[data-panel]")) {
  toggle.addEventListener("click", () => {
    const key = toggle.dataset.panel as Split;
    state.hidden = state.hidden.includes(key) ? state.hidden.filter((item) => item !== key) : [...state.hidden, key];
    save();
    apply();
  });
}

export type DockTab = "timeline" | "graph" | "assets";
let dockListener: ((tab: DockTab) => void) | undefined;
export function onDock(listener: (tab: DockTab) => void): void { dockListener = listener; }

export function showDock(tab: DockTab): void {
  for (const id of ["timeline", "graph", "assets"] as const) {
    pressed(byId(`${id}-tab`), id === tab);
    byId(`${id}-tab`).classList.toggle("active", id === tab);
    byId(`${id}-panel`).hidden = id !== tab;
  }
  byId("import-png").hidden = tab !== "assets";
  if (state.hidden.includes("dock")) { state.hidden = state.hidden.filter((item) => item !== "dock"); save(); apply(); }
  dockListener?.(tab);
}
byId("timeline-tab").addEventListener("click", () => showDock("timeline"));
byId("graph-tab").addEventListener("click", () => showDock("graph"));
byId("assets-tab").addEventListener("click", () => showDock("assets"));
apply();
