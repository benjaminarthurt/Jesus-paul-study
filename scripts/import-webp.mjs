import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [sourceFile, htmlDirectory] = process.argv.slice(2);
assert.ok(sourceFile && htmlDirectory, "Usage: node scripts/import-webp.mjs <engwebp_vpl.txt> <extracted HTML directory>");
const source = readFileSync(sourceFile);
assert.equal(
  createHash("sha256").update(source).digest("hex"),
  "a6df38da0fa7f92b7a5d249b14799dcfd583986db3fca0a3ab4c26857ca7d3f8",
  "WEBP input differs from the cited VPL snapshot"
);

const chapters = new Map();
const filenameCodes = new Map(Object.entries({
  MAR: "MRK", JOH: "JHN", PHI: "PHP", JAM: "JAS", "1JO": "1JN", "2JO": "2JN", "3JO": "3JN"
}));
let newTestament = false;
for (const line of source.toString("utf8").split(/\r?\n/)) {
  if (line.startsWith("MAT 1:1 ")) newTestament = true;
  if (!newTestament || !line) continue;
  const [, book, chapter, verse, text] = /^([A-Z0-9]{3}) (\d+):(\d+) (.*)$/.exec(line) ?? [];
  assert.ok(book, "Unexpected VPL line: " + line);
  const id = (filenameCodes.get(book) ?? book) + chapter.padStart(2, "0");
  if (!chapters.has(id)) chapters.set(id, []);
  const rows = chapters.get(id);
  assert.equal(Number(verse), rows.length + 1, id + ":" + verse);
  rows.push(text || null);
}

assert.equal(chapters.size, 260);
for (const [id, verses] of chapters) {
  const html = readFileSync(join(htmlDirectory, id + ".htm"), "utf8");
  const anchors = new Set([...html.matchAll(/\bid="V(\d+)"/g)].map(match => Number(match[1])));
  verses.forEach((text, index) => {
    if (text !== null) assert.ok(anchors.has(index + 1), "Missing WEBP anchor: " + id + "#V" + (index + 1));
  });
}
const output = [...chapters].map(([id, verses]) => "  " + JSON.stringify(id) + ": " + JSON.stringify(verses));
writeFileSync("research/text/webp-nt.json", "{\n" + output.join(",\n") + "\n}\n");
