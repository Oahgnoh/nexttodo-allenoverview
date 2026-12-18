#!/usr/bin/env node
// Regenerates the README screenshots that show the overview card: docs/overview-tiles.png,
// overview-ring.png, overview-masthead.png, hero.png, dark.png, wide.png and settings.png. The
// built panel and settings pages in dist/plugin/ are loaded into a mock host (docs-shots-mock.js
// stands in for `nt`, the app's theme variables and its row/switch/segmented controls) and shot
// with Edge at 2x, so the colours and layouts are the real ones. The heatmap-only screenshots
// (heatmap-rolling/year/palettes) are not touched. Run `npm run build` first; the shots land in
// docs/ with the exact widths the previous set used (724 / 1404 px).

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync, inflateSync } from "node:zlib";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const work = join(root, "dist", "docs-shots");
const panel = join(root, "dist", "plugin", "panel.html");
if (!existsSync(panel)) {
  console.error("dist/plugin/panel.html is missing — run `npm run build` first.");
  process.exit(1);
}

const edge = [
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
].find((p) => existsSync(p));
if (!edge) {
  console.error("Microsoft Edge was not found; edit scripts/docs-shots.mjs with its path.");
  process.exit(1);
}

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });

const mock = readFileSync(join(root, "scripts", "docs-shots-mock.js"), "utf-8");
// A classic script before each page's module one: it runs during parsing, long before the module
// evaluates, so `nt` and the host components exist when the page builds its rows.
for (const name of ["panel.html", "settings.html"]) {
  const html = readFileSync(join(root, "dist", "plugin", name), "utf-8");
  const out = html.replace("<script type=\"module\">", "<script>" + mock + "</script><script type=\"module\">");
  if (out === html) {
    console.error("Could not find the module script in " + name + " to inject the mock in front of.");
    process.exit(1);
  }
  writeFileSync(join(work, name), out, "utf-8");
}

/** Each README shot: the query that sets the mock up, the CSS width of the slot, where it goes. */
const SHOTS = [
  { file: "overview-tiles.png", q: "style=tiles&heat=0", w: 362 },
  { file: "overview-ring.png", q: "style=ring&heat=0", w: 362 },
  { file: "overview-masthead.png", q: "style=masthead&heat=0", w: 362 },
  { file: "hero.png", q: "style=tiles&heat=1", w: 362 },
  { file: "dark.png", q: "style=tiles&heat=1&dark=1", w: 362 },
  { file: "wide.png", q: "style=tiles&heat=1&wide=1", w: 702 },
  { file: "tray.png", q: "style=tiles&heat=1&tray=1", w: 362 },
  { file: "settings.png", q: "page=settings", w: 430 },
];

function run(args) {
  return execFileSync(edge, args, { encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"], timeout: 60000 });
}

/** Crops an 8-bit RGB PNG (what Edge writes) to `keep` device rows, in place. */
function cropPng(path, keep) {
  const buf = readFileSync(path);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (buf[24] !== 8 || buf[25] !== 2) throw new Error("unexpected PNG format in " + path);
  const bpp = 3;
  const parts = [];
  let pos = 8;
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    if (type === "IDAT") parts.push(buf.subarray(pos + 8, pos + 8 + len));
    pos += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const stride = width * bpp;
  const rows = [];
  let prev = Buffer.alloc(stride);
  let p = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[p++];
    const line = Buffer.from(raw.subarray(p, p + stride));
    p += stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? line[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      if (filter === 1) line[i] = (line[i] + a) & 255;
      else if (filter === 2) line[i] = (line[i] + b) & 255;
      else if (filter === 3) line[i] = (line[i] + ((a + b) >> 1)) & 255;
      else if (filter === 4) {
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        line[i] = (line[i] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
    }
    rows.push(line);
    prev = line;
  }
  const cut = Math.min(rows.length, Math.max(1, keep));
  const outRaw = Buffer.alloc(cut * (stride + 1));
  for (let y = 0; y < cut; y++) {
    outRaw[y * (stride + 1)] = 0;
    rows[y].copy(outRaw, y * (stride + 1) + 1);
  }
  const crcTable = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[n] = c >>> 0;
  }
  const chunk = (type, data) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(data.length, 0);
    head.write(type, 4, "ascii");
    let crc = 0xffffffff;
    for (const byte of Buffer.concat([head.subarray(4), data])) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
    const tail = Buffer.alloc(4);
    tail.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 0);
    return Buffer.concat([head, data, tail]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(cut, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  writeFileSync(path, Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(outRaw)),
    chunk("IEND", Buffer.alloc(0)),
  ]));
}

/** Extra CSS height around each shot: a viewport the exact height of the content drops the second
 * card in the raster. The surplus is cropped away afterwards. */
const SHOOT_PAD = 220;

function pageOf(q) {
  return q.includes("page=settings") ? "settings.html" : "panel.html";
}

function measure(w, q) {
  const url = "file://" + join(work, pageOf(q)).replace(/\\/g, "/") + "?" + q;
  // Virtual time lets the mock's measure timer run before the dump; without it the capture can
  // land on the first pass, before the heatmap's aspect-ratio cells have laid out.
  const out = run(["--headless=new", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=4000",
    "--window-size=" + w + ",600", "--dump-dom", url]);
  const m = out.match(/<title>H(\d+)<\/title>/);
  return m ? Number(m[1]) : 120;
}

for (const shot of SHOTS) {
  const h = measure(shot.w, shot.q);
  const dest = join(root, "docs", shot.file);
  const url = "file://" + join(work, pageOf(shot.q)).replace(/\\/g, "/") + "?" + shot.q;
  run([
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--virtual-time-budget=4000",
    "--force-device-scale-factor=2",
    "--window-size=" + shot.w + "," + (h + SHOOT_PAD),
    "--screenshot=" + dest,
    url,
  ]);
  cropPng(dest, h * 2);
  console.log("docs/" + shot.file + "  " + shot.w + "x" + h + " css");
}

// The harness lives under dist/ and is rebuilt each run; nothing to keep.
console.log("done.");
