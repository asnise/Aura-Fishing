import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join } from "node:path";

// Project history kept in a real file (survives reinstalls and cleared browser data), shared by every editor window.
const LIMIT = 30;
const file = join(process.env.AURA_EDITOR_DATA ?? join(homedir(), ".aura-particle-editor"), "recent.json");

export interface RecentEntry { path: string; name: string; modified: number | null; exists: boolean }

async function read(): Promise<string[]> {
  try {
    const list: unknown = JSON.parse(await readFile(file, "utf8"));
    return Array.isArray(list) ? list.filter((item): item is string => typeof item === "string" && isAbsolute(item)) : [];
  } catch { return []; }
}

async function write(list: string[]): Promise<void> {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file + ".tmp", JSON.stringify(list.slice(0, LIMIT), null, 2));
  await rename(file + ".tmp", file);
}

export async function recentList(): Promise<RecentEntry[]> {
  return Promise.all((await read()).map(async (path) => {
    try {
      const info = await stat(path);
      let name = basename(dirname(path));
      try {
        const parsed = JSON.parse(await readFile(path, "utf8")) as { name?: unknown };
        if (typeof parsed.name === "string" && parsed.name.trim()) name = parsed.name.trim();
      } catch { /* unreadable: keep the folder name */ }
      return { path, name, modified: info.mtimeMs, exists: true };
    } catch {
      return { path, name: basename(dirname(path)), modified: null, exists: false };
    }
  }));
}

export async function recentUpdate(action: string, path?: string, paths?: string[]): Promise<RecentEntry[]> {
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  let list = await read();
  if (action === "clear") list = [];
  else if (action === "remove" && path) list = list.filter((item) => !same(item, path));
  else if (action === "add" && path && isAbsolute(path)) list = [path, ...list.filter((item) => !same(item, path))];
  else if (action === "merge" && paths) { // one-time import of the old browser-storage list
    for (const item of paths) if (isAbsolute(item) && !list.some((known) => same(known, item))) list.push(item);
  }
  await write(list);
  return recentList();
}
