// The repository's READMEs are an illustrated guide for GitHub. NextTodo shows the READMEs *inside*
// the package in its install dialog and plugin details, where only the first lines fit and docs/
// pictures are not shipped. This swaps them for the short introductions in intro/, puts the one
// small style picture they open with into the package too, then rewrites dist/plugin.zip in the
// same stored format nexttodo-plugin build uses.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { crc32 } from "node:zlib";

const zip = readFileSync("dist/plugin.zip");
let eocd = -1;
for (let i = zip.length - 22; i >= 0; i--) {
  if (zip.readUInt32LE(i) === 0x06054b50) {
    eocd = i;
    break;
  }
}
if (eocd < 0) throw new Error("dist/plugin.zip has no end of central directory");

/** The names and contents of the built package, in their original order. */
const files = [];
const count = zip.readUInt16LE(eocd + 10);
let p = zip.readUInt32LE(eocd + 16);
for (let n = 0; n < count; n++) {
  if (zip.readUInt32LE(p) !== 0x02014b50) throw new Error("bad central directory entry");
  const nameLen = zip.readUInt16LE(p + 28);
  const extraLen = zip.readUInt16LE(p + 30);
  const commentLen = zip.readUInt16LE(p + 32);
  const at = zip.readUInt32LE(p + 42);
  const name = zip.toString("utf8", p + 46, p + 46 + nameLen);
  const localName = zip.readUInt16LE(at + 26);
  const localExtra = zip.readUInt16LE(at + 28);
  const size = zip.readUInt32LE(at + 18);
  const from = at + 30 + localName + localExtra;
  files.push({ name, data: zip.subarray(from, from + size) });
  p += 46 + nameLen + extraLen + commentLen;
}

for (const name of ["README.md", "README.en.md"]) {
  const intro = readFileSync(join("intro", name));
  const found = files.find((file) => file.name === name);
  if (found) found.data = intro;
  else files.push({ name, data: intro });
  writeFileSync(join("dist", "plugin", name), intro);
}

// The one picture the introductions open with: kept small so the package stays small.
for (const name of ["docs/styles.png"]) {
  if (!existsSync(name)) continue;
  const data = readFileSync(name);
  const found = files.find((file) => file.name === name);
  if (found) found.data = data;
  else files.push({ name, data });
  mkdirSync(dirname(join("dist", "plugin", name)), { recursive: true });
  writeFileSync(join("dist", "plugin", name), data);
}

writeFileSync("dist/plugin.zip", storedZip(files));
console.log(`已换上介绍：${files.map((file) => file.name).join(", ")}`);

/** A zip of `files`, stored as they are, without dates, so the same files make the same zip. */
function storedZip(files) {
  /** @type {Buffer[]} */
  const parts = [];
  /** @type {Buffer[]} */
  const central = [];
  let offset = 0;
  for (const { name, data } of files) {
    const path = Buffer.from(name);
    const sum = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0x21, 12);
    local.writeUInt32LE(sum, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(path.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(20, 4);
    entry.writeUInt16LE(20, 6);
    entry.writeUInt16LE(0x0800, 8);
    entry.writeUInt16LE(0x21, 14);
    entry.writeUInt32LE(sum, 16);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt32LE(data.length, 24);
    entry.writeUInt16LE(path.length, 28);
    entry.writeUInt32LE(offset, 42);
    parts.push(local, path, data);
    central.push(entry, path);
    offset += local.length + path.length + data.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(central.reduce((n, b) => n + b.length, 0), 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, ...central, end]);
}
