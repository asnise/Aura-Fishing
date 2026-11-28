// Animux-style menu bar: click to open, hover to switch, Esc / outside click to close.
const menus = [...document.querySelectorAll<HTMLElement>("#menubar .menu")];

function close(): void {
  for (const menu of menus) {
    menu.querySelector(".menu-btn")?.classList.remove("open");
    menu.querySelector<HTMLElement>(".menu-pop")!.hidden = true;
  }
}

function open(menu: HTMLElement): void {
  close();
  menu.querySelector(".menu-btn")?.classList.add("open");
  menu.querySelector<HTMLElement>(".menu-pop")!.hidden = false;
  // Show current state (Grid, panels...) as check marks.
  for (const item of menu.querySelectorAll<HTMLElement>("[data-click]")) {
    const target = document.getElementById(item.dataset.click!);
    const state = target?.getAttribute("aria-pressed");
    if (state) item.setAttribute("aria-pressed", state);
    (item as HTMLButtonElement).disabled = target instanceof HTMLButtonElement && target.disabled;
  }
}

for (const menu of menus) {
  const button = menu.querySelector<HTMLElement>(".menu-btn")!;
  button.addEventListener("click", () => (menu.querySelector<HTMLElement>(".menu-pop")!.hidden ? open(menu) : close()));
  button.addEventListener("mouseenter", () => { if (menus.some((item) => !item.querySelector<HTMLElement>(".menu-pop")!.hidden)) open(menu); });
}
for (const item of document.querySelectorAll<HTMLElement>(".menu-item")) {
  item.addEventListener("click", () => {
    if (item.hasAttribute("data-keep")) return; // submenu parents stay open
    const { click, key } = item.dataset;
    close();
    if (click) document.getElementById(click)?.click();
    else if (key) window.dispatchEvent(new KeyboardEvent("keydown", { key, ctrlKey: true, bubbles: true, cancelable: true }));
  });
}
document.addEventListener("pointerdown", (event) => { if (!(event.target as Element).closest(".menu")) close(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
