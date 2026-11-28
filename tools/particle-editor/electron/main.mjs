// Electron shell: runs the existing local editor server and shows it in a native window.
// Headless mode (no window, no dialogs, works while another editor is open):
//   AuraParticleEditor.exe --export <project.json> --out <video.mp4|webm> [--size 1920x1080] [--fps 30] [--seconds 18.4]
//                          [--loops 1] [--quality 16] [--title] [--no-grid] [--no-mannequin] [--transparent] [--result <file.json>]
import { app, BrowserWindow, Menu, dialog, shell, utilityProcess } from "electron";
import { existsSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const UrlPrefix = "VFX_EDITOR_URL=";
const install = dirname(process.execPath);
const server = join(install, "app", "server", "server.js");
const args = process.argv.slice(app.isPackaged ? 1 : 2);

function option(name) {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
}

/** Parsed headless job, or null for the normal editor window. */
const job = (() => {
  const project = option("--export");
  if (!project) return null;
  const [width, height] = (option("--size") ?? "1920x1080").split("x").map(Number);
  const number = name => (option(name) === undefined ? undefined : Number(option(name)));
  return {
    project: resolve(project), result: option("--result"),
    out: resolve(option("--out") ?? ""), width, height, fps: number("--fps"), seconds: number("--seconds"), loops: number("--loops"),
    quality: number("--quality"), title: args.includes("--title"), grid: args.includes("--no-grid") ? false : undefined,
    mannequin: args.includes("--no-mannequin") ? false : undefined, transparent: args.includes("--transparent"), tier: number("--tier"),
  };
})();

function findWorkspace(start) {
  for (let dir = resolve(start); ; dir = dirname(dir)) {
    if (existsSync(join(dir, "default.project.json"))) return dir;
    if (dirname(dir) === dir) return null;
  }
}

if (job) app.setPath("userData", join(tmpdir(), "aura-particle-export-" + process.pid)); // never fights the open editor's profile
else if (!app.requestSingleInstanceLock()) app.quit();

let child;
let window;

function finish(code, payload) {
  const text = JSON.stringify(payload);
  if (job?.result) try { writeFileSync(job.result, text); } catch { /* the caller also sees the exit code */ }
  console.log((code === 0 ? "EXPORT_OK " : "EXPORT_ERROR ") + text);
  child?.kill();
  app.exit(code);
}

function fail(message) {
  if (job) return finish(1, { error: message });
  dialog.showErrorBox("Aura Particle Editor", message);
  app.quit();
}

function startServer() {
  if (!existsSync(server)) return fail("The editor's app folder must be beside AuraParticleEditor.exe.");
  const workspace = findWorkspace(job?.project ? dirname(job.project) : install) ?? findWorkspace(install) ?? findWorkspace(process.cwd()) ?? process.cwd();
  const file = job ? job.project : args.find(arg => !arg.startsWith("-"));
  const serverArgs = ["--workspace", workspace, ...(file ? ["--file", resolve(file)] : [])];
  child = utilityProcess.fork(server, serverArgs, { cwd: workspace, stdio: "pipe" });
  let errors = "";
  let url;
  child.stdout.on("data", chunk => {
    for (const line of String(chunk).split(/\r?\n/)) {
      if (!url && line.startsWith(UrlPrefix)) { url = line.slice(UrlPrefix.length); if (job) runJob(url); else openWindow(url); }
    }
  });
  child.stderr.on("data", chunk => { if (errors.length < 1200) errors += chunk; });
  child.on("exit", () => { if (!url) fail("The editor server could not start.\n\n" + errors.trim()); else if (!job) app.quit(); });
}

async function runJob(url) {
  const hidden = new BrowserWindow({
    show: false, width: 1500, height: 900,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false },
  });
  const guard = setTimeout(() => finish(1, { error: "Timed out." }), 15 * 60 * 1000);
  try {
    await hidden.loadURL(url);
    const run = code => hidden.webContents.executeJavaScript(code, true);
    for (let i = 0; i < 120; i++) {   // wait for the project to load
      const state = await run("window.__editorState ? window.__editorState() : null");
      if (state?.ready && state.filePath) break;
      if (i === 119) throw new Error("The project did not open: " + job.project);
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    const { project, result, ...settings } = job;
    void project; void result;
    const saved = await run(`window.__runExport(${JSON.stringify(settings)})`);
    clearTimeout(guard);
    finish(0, saved);
  } catch (error) {
    clearTimeout(guard);
    finish(1, { error: error instanceof Error ? error.message : String(error) });
  }
}

function openWindow(url) {
  window = new BrowserWindow({
    width: 1500, height: 940, minWidth: 1000, minHeight: 640,
    title: "Aura Particle Editor", icon: join(dirname(fileURLToPath(import.meta.url)), "icon.ico"), backgroundColor: "#1b1d22", autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  window.webContents.setWindowOpenHandler(({ url: target }) => {
    if (/^https?:/.test(target) && !target.startsWith(new URL(url).origin)) void shell.openExternal(target);
    return { action: "deny" };
  });
  window.webContents.on("will-navigate", (event, target) => {
    if (new URL(target).origin !== new URL(url).origin) event.preventDefault();
  });
  window.on("page-title-updated", event => event.preventDefault());
  void window.loadURL(url);
}

app.on("second-instance", () => { if (window) { if (window.isMinimized()) window.restore(); window.focus(); } });
app.on("window-all-closed", () => { if (!job) app.quit(); });
app.on("quit", () => child?.kill());
Menu.setApplicationMenu(null);
app.whenReady().then(startServer);
