import { element } from "./dom.js";

export interface MenuItem {
  label?: string;
  hint?: string;
  run?: () => void;
  danger?: boolean;
  disabled?: boolean;
  separator?: boolean;
}

let open: HTMLElement | null = null;

export function closeMenu(): void {
  open?.remove();
  open = null;
}

/** Context menu at the pointer; closes on outside click, Escape, scroll or window blur. */
export function showMenu(x: number, y: number, items: MenuItem[]): void {
  closeMenu();
  const menu = element("div", "popup ctxmenu");
  menu.setAttribute("role", "menu");
  for (const item of items) {
    if (item.separator) { menu.append(element("div", "menu-sep")); continue; }
    const row = element("button", item.danger ? "ctx-item danger" : "ctx-item");
    row.type = "button";
    row.disabled = !!item.disabled;
    row.append(element("span", "menu-lbl", item.label ?? ""));
    if (item.hint) row.append(element("span", "menu-key", item.hint));
    row.addEventListener("click", () => { closeMenu(); item.run?.(); });
    menu.append(row);
  }
  document.body.append(menu);
  const box = menu.getBoundingClientRect();
  menu.style.left = `${Math.max(4, Math.min(x, window.innerWidth - box.width - 4))}px`;
  menu.style.top = `${Math.max(4, Math.min(y, window.innerHeight - box.height - 4))}px`;
  open = menu;
}

document.addEventListener("pointerdown", (event) => { if (open && !open.contains(event.target as Node)) closeMenu(); }, true);
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });
document.addEventListener("scroll", closeMenu, true);
window.addEventListener("blur", closeMenu);
