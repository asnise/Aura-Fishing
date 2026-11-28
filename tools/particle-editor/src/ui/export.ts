import type { Asset, Camera, Project, Vec3 } from "../model.js";
import { PreviewRenderer } from "../render/preview.js";
import { byId, clamp } from "./dom.js";

// Video export: renders every frame with a separate offscreen renderer at the exact output size and encodes it with
// WebCodecs (H.264 MP4 when this machine can encode it, otherwise VP9 WebM). Frame accurate and faster than real time.

export interface ExportHost {
  project: () => Project;
  texture: (asset: Asset) => string;
  camera: () => Camera;
  pan: () => Vec3;
  tier: () => number;
  viewportSize: () => { width: number; height: number };
}

interface Options {
  width: number; height: number; fps: number; loops: number; seconds: number; title: boolean; mbps: number;
  format: "mp4" | "webm"; transparent: boolean; grid: boolean; mannequin: boolean; tier: number;
}

type Muxer = { addVideoChunk: (chunk: EncodedVideoChunk, meta?: EncodedVideoChunkMetadata) => void; finalize: () => void };
type Target = { buffer: ArrayBuffer };
type MuxerModule = { Muxer: new (options: unknown) => Muxer; ArrayBufferTarget: new () => Target };

const even = (value: number): number => Math.max(2, Math.round(value / 2) * 2);
const mp4Codec = (width: number, height: number): string => (width * height > 1920 * 1088 ? "avc1.640033" : "avc1.640028");
const webmCodec = (width: number, height: number): string => (width * height > 1920 * 1088 ? "vp09.00.51.08" : "vp09.00.41.08");

async function supports(format: "mp4" | "webm", width: number, height: number, fps: number, alpha = false): Promise<boolean> {
  if (typeof VideoEncoder === "undefined" || typeof VideoFrame === "undefined") return false;
  try {
    const result = await VideoEncoder.isConfigSupported({
      codec: format === "mp4" ? mp4Codec(width, height) : webmCodec(width, height), width: even(width), height: even(height),
      bitrate: 8_000_000, framerate: fps, ...(alpha ? { alpha: "keep" as const } : {}),
    });
    return result.supported === true;
  } catch { return false; }
}

/** Effect name in the lower left corner (for review clips and contact sheets). */
function drawTitle(canvas: HTMLCanvasElement, name: string): void {
  const context = canvas.getContext("2d");
  if (!context) return;
  const size = Math.max(14, Math.round(canvas.height * 0.045));
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.globalAlpha = 1;
  context.globalCompositeOperation = "source-over";
  context.font = `600 ${size}px "Segoe UI", sans-serif`;
  context.textBaseline = "alphabetic";
  context.shadowColor = "rgba(0,0,0,.85)";
  context.shadowBlur = size * 0.35;
  context.fillStyle = "#f3f3f3";
  context.fillText(name, size * 0.8, canvas.height - size * 0.8);
  context.restore();
}

async function render(host: ExportHost, options: Options, progress: (done: number, total: number) => void, signal: AbortSignal): Promise<Blob> {
  const project = host.project();
  const width = even(options.width), height = even(options.height);
  const box = document.createElement("div");
  box.style.cssText = `position:fixed;left:-20000px;top:0;width:${width}px;height:${height}px;pointer-events:none;overflow:hidden`;
  const canvas = document.createElement("canvas");
  canvas.style.cssText = `display:block;width:${width}px;height:${height}px`;
  box.append(canvas);
  document.body.append(box);

  let encoder: VideoEncoder | null = null;
  try {
    const failures: Error[] = [];
    const renderer = new PreviewRenderer(canvas, (message) => failures.push(new Error(message)), { alpha: options.transparent });
    renderer.density = 1;
    renderer.transparent = options.transparent;
    renderer.pan = host.pan();
    // The export uses its own copy of the scene flags; the editor's view settings stay untouched.
    const copy: Project = { ...project, scene: { ...project.scene, grid: options.grid, mannequin: options.mannequin } };
    await renderer.setProject(copy, host.texture);
    if (signal.aborted) throw new DOMException("Cancelled", "AbortError");

    const webm = options.format === "webm";
    const module = (await import(/* @vite-ignore */ (webm ? "/ui/vendor/webm-muxer.js" : "/ui/vendor/mp4-muxer.js") as string)) as MuxerModule;
    const target = new module.ArrayBufferTarget();
    const muxer = new module.Muxer(webm
      ? { target, video: { codec: "V_VP9", width, height, frameRate: options.fps, alpha: options.transparent } }
      : { target, fastStart: "in-memory", video: { codec: "avc", width, height, frameRate: options.fps } });

    let encoderError: Error | null = null;
    encoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (error) => { encoderError = error; },
    });
    const bitrate = Math.round(clamp(options.mbps * (width * height) / (1920 * 1080), 2, 80) * 1_000_000);
    encoder.configure({
      codec: webm ? webmCodec(width, height) : mp4Codec(width, height), width, height, bitrate, framerate: options.fps,
      ...(webm && options.transparent ? { alpha: "keep" as const } : {}),
      ...(webm ? {} : { avc: { format: "avc" as const } }),
    });

    // Fixed length (seconds) wins over loops; the effect simply keeps looping inside it.
    const total = Math.max(1, Math.round((options.seconds > 0 ? options.seconds : project.duration * options.loops) * options.fps));
    const camera = host.camera();
    const step = 1_000_000 / options.fps;
    for (let i = 0; i < total; i++) {
      if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
      if (encoderError) throw encoderError;
      renderer.render((i / options.fps) % project.duration, options.tier, camera);
      if (options.title) drawTitle(canvas, project.name);
      const frame = new VideoFrame(canvas, { timestamp: Math.round(i * step), duration: Math.round(step), alpha: options.transparent ? "keep" : "discard" });
      encoder.encode(frame, { keyFrame: i % (options.fps * 2) === 0 });
      frame.close();
      while (encoder.encodeQueueSize > 6) await new Promise((resolve) => setTimeout(resolve, 2));
      if (i % 4 === 0) { progress(i + 1, total); await new Promise((resolve) => setTimeout(resolve, 0)); }
    }
    await encoder.flush();
    if (encoderError) throw encoderError;
    muxer.finalize();
    progress(total, total);
    if (failures.length) console.warn("Export warnings:", failures.map((failure) => failure.message));
    return new Blob([target.buffer], { type: webm ? "video/webm" : "video/mp4" });
  } finally {
    if (encoder && encoder.state !== "closed") encoder.close();
    box.remove();
  }
}

export interface HeadlessJob {
  out: string; width?: number; height?: number; fps?: number; seconds?: number; loops?: number; quality?: number;
  title?: boolean; grid?: boolean; mannequin?: boolean; transparent?: boolean; tier?: number;
}

export function initVideoExport(host: ExportHost): void {
  // Used by `AuraParticleEditor.exe --export ...` and the MCP tool: render and save without any dialog.
  (window as unknown as { __runExport?: (job: HeadlessJob) => Promise<unknown> }).__runExport = async (job) => {
    const scene = host.project().scene;
    const format = /\.webm$/i.test(job.out) || job.transparent ? "webm" : "mp4";
    const width = job.width ?? 1920, height = job.height ?? 1080, fps = job.fps ?? 30;
    if (!(await supports(format, width, height, fps, format === "webm" && !!job.transparent))) throw new Error(`This computer cannot encode ${format} at ${width}x${height}.`);
    const blob = await render(host, {
      width, height, fps, loops: job.loops ?? 1, seconds: job.seconds ?? 0, title: !!job.title, mbps: job.quality ?? 16, format,
      transparent: !!job.transparent, grid: job.grid ?? scene.grid, mannequin: job.mannequin ?? scene.mannequin, tier: job.tier ?? host.tier(),
    }, () => undefined, new AbortController().signal);
    const key = new URLSearchParams(location.search).get("key") ?? "";
    const reply = await fetch(`/api/save-video?path=${encodeURIComponent(job.out)}`, { method: "POST", headers: { "X-Editor-Key": key }, body: blob });
    const result = await reply.json() as { error?: string };
    if (!reply.ok) throw new Error(result.error ?? reply.statusText);
    return result;
  };

  const dialog = byId<HTMLDialogElement>("export-dialog");
  const size = byId<HTMLSelectElement>("export-size");
  const fps = byId<HTMLSelectElement>("export-fps");
  const loops = byId<HTMLSelectElement>("export-loops");
  const seconds = byId<HTMLInputElement>("export-seconds");
  const title = byId<HTMLInputElement>("export-title");
  const quality = byId<HTMLSelectElement>("export-quality");
  const format = byId<HTMLSelectElement>("export-format");
  const transparent = byId<HTMLInputElement>("export-transparent");
  const grid = byId<HTMLInputElement>("export-grid");
  const mannequin = byId<HTMLInputElement>("export-mannequin");
  const start = byId<HTMLButtonElement>("export-start");
  const cancel = byId<HTMLButtonElement>("export-cancel");
  const bar = byId<HTMLProgressElement>("export-progress");
  const status = byId("export-status");
  const summary = byId("export-summary");
  let running: AbortController | null = null;

  const dimensions = (): { width: number; height: number } => {
    if (size.value === "viewport") return host.viewportSize();
    const [width, height] = size.value.split("x").map(Number);
    return { width, height };
  };
  const refreshSummary = (): void => {
    const { width, height } = dimensions();
    const length = Number(seconds.value) > 0 ? Number(seconds.value) : host.project().duration * Number(loops.value);
    summary.textContent = `${even(width)} x ${even(height)}, ${fps.value} fps, ${length.toFixed(1)} s, ${Math.round(length * Number(fps.value))} frames`;
  };

  async function probe(keepStatus = false): Promise<void> {
    const { width, height } = dimensions();
    const rate = Number(fps.value);
    const [mp4, webm, alpha] = await Promise.all([supports("mp4", width, height, rate), supports("webm", width, height, rate), supports("webm", width, height, rate, true)]);
    for (const option of Array.from(format.options)) option.disabled = option.value === "mp4" ? !mp4 : !webm;
    if (format.selectedOptions[0]?.disabled) format.value = mp4 ? "mp4" : "webm";
    transparent.disabled = !alpha;
    if (!alpha) transparent.checked = false;
    start.disabled = !mp4 && !webm;
    if (!keepStatus) status.textContent = !mp4 && !webm ? "This computer cannot encode video here." : mp4 ? "" : "MP4 (H.264) is not available on this computer; WebM is used.";
    refreshSummary();
  }

  for (const control of [size, fps, loops, quality]) control.addEventListener("change", () => void probe());
  seconds.addEventListener("input", refreshSummary);
  transparent.addEventListener("change", () => { if (transparent.checked) format.value = "webm"; });
  format.addEventListener("change", () => { if (format.value === "mp4") transparent.checked = false; });

  byId("export-video").addEventListener("click", () => {
    const scene = host.project().scene;
    grid.checked = scene.grid;
    mannequin.checked = scene.mannequin;
    bar.value = 0;
    bar.hidden = true;
    cancel.textContent = "Close";
    dialog.showModal();
    void probe();
  });
  cancel.addEventListener("click", () => { if (running) running.abort(); else dialog.close(); });
  dialog.addEventListener("cancel", (event) => { if (running) { event.preventDefault(); running.abort(); } });

  start.addEventListener("click", async () => {
    if (running) return;
    const { width, height } = dimensions();
    const options: Options = {
      width, height, fps: Number(fps.value), loops: Number(loops.value), seconds: Number(seconds.value) || 0, title: title.checked, mbps: Number(quality.value),
      format: transparent.checked ? "webm" : (format.value as "mp4" | "webm"), transparent: transparent.checked,
      grid: grid.checked, mannequin: mannequin.checked, tier: host.tier(),
    };
    running = new AbortController();
    for (const control of [size, fps, loops, seconds, title, quality, format, transparent, grid, mannequin, start]) control.disabled = true;
    cancel.textContent = "Cancel";
    bar.hidden = false;
    bar.value = 0;
    status.textContent = "Loading textures...";
    try {
      const blob = await render(host, options, (done, total) => {
        bar.value = done / total;
        status.textContent = `Rendering frame ${done} of ${total} (${Math.round((100 * done) / total)}%)`;
      }, running.signal);
      const name = `${host.project().name.replace(/[^\w -]/g, "_").trim() || "effect"}.${options.format}`;
      (window as unknown as { __lastExport?: { blob: Blob; name: string } }).__lastExport = { blob, name };
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = name;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
      status.textContent = `Done: ${name} (${(blob.size / 1_048_576).toFixed(1)} MB). Choose where to save it in the dialog that opened.`;
    } catch (error) {
      status.textContent = error instanceof DOMException && error.name === "AbortError" ? "Export cancelled." : `Export failed: ${error instanceof Error ? error.message : String(error)}`;
    } finally {
      running = null;
      for (const control of [size, fps, loops, seconds, title, quality, format, grid, mannequin, start]) control.disabled = false;
      cancel.textContent = "Close";
      void probe(true);
    }
  });
}
