import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const sourceDir = dirname(fileURLToPath(import.meta.url));
const textureDir = join(sourceDir, "..", "textures");
const cellSize = 512;
const sheetSize = cellSize * 2;
const flameBase = 444;

function magick(args, input) {
    return execFileSync("magick", args, { input, maxBuffer: 16 * 1024 * 1024 });
}

function readCells(asset) {
    const path = join(sourceDir, "imagegen", `${asset}.png`);
    const [width, height] = magick(["identify", "-ping", "-format", "%w %h", path])
        .toString().split(" ").map(Number);
    if (width !== height || width < 2 || width % 2 !== 0) {
        throw new Error(`${asset} must be a square 2x2 sheet`);
    }
    const pixels = magick([path, "-colorspace", "Gray", "-depth", "8", "gray:-"]);
    const size = width / 2;
    const cells = [];
    for (let index = 0; index < 4; index++) {
        const x = (index % 2) * size;
        const y = Math.floor(index / 2) * size;
        const cell = Buffer.alloc(size * size);
        for (let row = 0; row < size; row++) {
            const start = (y + row) * width + x;
            pixels.copy(cell, row * size, start, start + size);
        }
        cells.push(cell);
    }
    return { cells, size };
}

function findFlameBase(pixels, size, ink) {
    const solid = ink ? (value) => value <= 96 : (value) => value >= 128;
    let base = size - 1;
    while (base >= 0 && !pixels.subarray(base * size, (base + 1) * size).some(solid)) {
        base--;
    }
    if (base < 0) throw new Error("A flame frame has no visible body");

    let sum = 0;
    let count = 0;
    // Align on the weight of the base so moving tips never shift the pivot.
    const top = Math.max(0, base - Math.round(size * 0.13));
    for (let y = top; y <= base; y++) {
        for (let x = 0; x < size; x++) {
            if (solid(pixels[y * size + x])) {
                sum += x;
                count++;
            }
        }
    }
    return { x: sum / count, y: base };
}

function fitCell(pixels, size, width, height, mode) {
    const ink = mode === "ink";
    const scaled = magick([
        "-size", `${size}x${size}`, "-depth", "8", "gray:-",
        "-filter", "Lanczos", "-resize", `${width}x${height}!`, "-depth", "8", "gray:-",
    ], pixels);
    let offsetX = (cellSize - width) / 2;
    let offsetY = (cellSize - height) / 2;
    if (mode !== "accent") {
        const base = findFlameBase(pixels, size, ink);
        offsetX = Math.round(cellSize / 2 - (base.x + 0.5) * width / size);
        offsetY = Math.round(flameBase - (base.y + 0.5) * height / size);
    }
    const cell = Buffer.alloc(cellSize * cellSize, ink ? 255 : 0);
    const left = Math.max(0, offsetX);
    const right = Math.min(cellSize, offsetX + width);
    const top = Math.max(0, offsetY);
    const bottom = Math.min(cellSize, offsetY + height);
    for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) {
            const value = scaled[(y - offsetY) * width + x - offsetX];
            cell[y * cellSize + x] = ink
                ? Math.min(255, Math.round(value * 255 / 248))
                : Math.max(0, Math.min(255, Math.round((value - 6) * 255 / 244)));
        }
    }
    return cell;
}

function packGrid(cells) {
    const sheet = Buffer.alloc(sheetSize * sheetSize);
    for (const [index, cell] of cells.entries()) {
        const x = (index % 2) * cellSize;
        const y = Math.floor(index / 2) * cellSize;
        for (let row = 0; row < cellSize; row++) {
            const start = row * cellSize;
            cell.copy(sheet, (y + row) * sheetSize + x, start, start + cellSize);
        }
    }
    return sheet;
}

function writePng(path, pixels, size, mode) {
    const alpha = mode !== "opaque";
    let bytes = pixels;
    if (alpha) {
        bytes = Buffer.alloc(pixels.length * 4);
        for (let i = 0; i < pixels.length; i++) {
            const value = pixels[i];
            const ink = mode === "ink";
            // Remove the white matte from ink edges and keep the original dark fill.
            const shade = ink ? Math.min(value, 64) : 255;
            const offset = i * 4;
            bytes[offset] = shade;
            bytes[offset + 1] = shade;
            bytes[offset + 2] = shade;
            bytes[offset + 3] = ink ? Math.min(255, Math.round((255 - value) * 255 / 191)) : value;
        }
    }
    const format = alpha ? ["rgba:-", "PNG32"] : ["gray:-", "PNG24"];
    magick(["-size", `${size}x${size}`, "-depth", "8", format[0], "-strip", `${format[1]}:${path}`], bytes);
}

mkdirSync(textureDir, { recursive: true });

const inner = readCells("ASSET_C01");
const innerSheet = packGrid(inner.cells.map((cell) => fitCell(cell, inner.size, 544, 500, "inner")));
const innerSource = join(sourceDir, "ASSET_C01.png");
writePng(innerSource, innerSheet, sheetSize, "opaque");
copyFileSync(innerSource, join(textureDir, "ASSET_C01.png"));

const outer = readCells("ASSET_C02");
const outerSheet = packGrid(outer.cells.map((cell) => fitCell(cell, outer.size, 438, 438, "ink")));
writePng(join(sourceDir, "ASSET_C02.png"), outerSheet, sheetSize, "opaque");
writePng(join(textureDir, "ASSET_C02.png"), outerSheet, sheetSize, "ink");

const accents = readCells("ASSET_C03");
const accentCells = accents.cells.map((cell, index) => {
    const edge = index === 3 ? 476 : cellSize;
    return fitCell(cell, accents.size, edge, edge, "accent");
});
writePng(join(sourceDir, "ASSET_C03.png"), packGrid(accentCells), sheetSize, "opaque");
for (const [index, cell] of accentCells.entries()) {
    const row = Math.floor(index / 2) + 1;
    const column = (index % 2) + 1;
    writePng(join(textureDir, `ASSET_C03_R${row}C${column}.png`), cell, cellSize, "glow");
}
