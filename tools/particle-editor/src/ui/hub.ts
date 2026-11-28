import { request } from "./api.js";
import type { RecentEntry, Sample } from "./api.js";
import { button, byId, element } from "./dom.js";

// Project Hub: full-screen launcher (like Unity Hub) with project history, examples, New and Open.
export interface HubActions {
  open(path: string): void;
  openSample(id: string): void;
  create(): void;
  browse(): void;
  remove(path: string): void;
  clear(): void;
}

export function initHub(actions: HubActions) {
  const root = byId("hub");
  const list = byId("hub-list");
  const search = byId<HTMLInputElement>("hub-search");
  const closeButton = byId("hub-close");
  let tab: "projects" | "examples" = "projects";
  let recent: RecentEntry[] = [];
  let samples: Sample[] | null = null;

  const fileName = (path: string) => path.split(/[\\/]/).slice(-3).join("/");
  const when = (time: number | null) => (time === null ? "Missing" : new Date(time).toLocaleString());

  function render(): void {
    byId("hub-projects-tab").setAttribute("aria-pressed", String(tab === "projects"));
    byId("hub-examples-tab").setAttribute("aria-pressed", String(tab === "examples"));
    byId("hub-clear").hidden = tab !== "projects" || !recent.length;
    const query = search.value.trim().toLowerCase();
    if (tab === "examples") {
      const rows = (samples ?? []).filter((item) => item.name.toLowerCase().includes(query));
      list.replaceChildren(...(rows.length ? rows.map((item) => {
        const row = button("", () => actions.openSample(item.id), "hub-row");
        row.append(element("span", "hub-name", item.name), element("span", "hub-path", "Example project, opened as a copy of the original file"));
        return row;
      }) : [element("p", "hub-empty", samples ? "No examples found in this workspace." : "Loading examples")]));
      return;
    }
    const rows = recent.filter((item) => (item.name + item.path).toLowerCase().includes(query));
    list.replaceChildren(...(rows.length ? rows.map((item) => {
      const row = element("div", "hub-row" + (item.exists ? "" : " missing"));
      row.tabIndex = 0;
      row.title = item.path;
      const open = () => (item.exists ? actions.open(item.path) : undefined);
      row.addEventListener("click", open);
      row.addEventListener("keydown", (event) => { if (event.key === "Enter") open(); });
      const remove = button("×", () => actions.remove(item.path), "hub-remove");
      remove.title = "Remove from list";
      remove.addEventListener("click", (event) => event.stopPropagation());
      row.append(element("span", "hub-name", item.name), element("span", "hub-path", fileName(item.path)), element("span", "hub-date", when(item.modified)), remove);
      return row;
    }) : [element("p", "hub-empty", recent.length ? "No project matches the search." : "No projects yet. Create a new project, open a file, or start from an example.")]));
  }

  function setTab(next: typeof tab): void {
    tab = next;
    search.value = "";
    if (next === "examples" && !samples) void request<Sample[]>("/api/samples").then((items) => { samples = items; render(); }).catch(() => { samples = []; render(); });
    render();
  }

  byId("hub-projects-tab").addEventListener("click", () => setTab("projects"));
  byId("hub-examples-tab").addEventListener("click", () => setTab("examples"));
  byId("hub-new").addEventListener("click", actions.create);
  byId("hub-open").addEventListener("click", actions.browse);
  byId("hub-clear").addEventListener("click", actions.clear);
  closeButton.addEventListener("click", () => hide());
  search.addEventListener("input", render);

  function hide(): void {
    root.hidden = true;
    byId("editor").inert = false;
  }
  return {
    show(canClose: boolean): void {
      closeButton.hidden = !canClose;
      root.hidden = false;
      byId("editor").inert = true;
      setTab("projects");
      search.focus();
    },
    hide,
    visible: () => !root.hidden,
    setRecent(items: RecentEntry[]): void { recent = items; render(); },
  };
}
