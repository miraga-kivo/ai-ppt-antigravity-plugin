// Node 22+. No network or HTML execution. Use a fresh directory per editing session.
import { readFileSync, writeFileSync, mkdirSync, lstatSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const [mode, source, dir, output] = process.argv.slice(2);
if (
  !source ||
  !dir ||
  !["unpack", "pack"].includes(mode) ||
  (mode === "pack" && !output)
)
  throw Error(
    "Usage: node revise.mjs unpack original.html folder | pack original.html folder revised.html",
  );
const max = 160 * 1024 ** 2;
function read(file, limit) {
  const info = lstatSync(file);
  assert(
    info.isFile() && info.size <= limit,
    "Expected a regular file within size limits",
  );
  return readFileSync(file);
}
const write = (file, data) =>
  writeFileSync(file, data, { flag: "wx", mode: 0o600 });
const original = read(source, max);
const digest = createHash("sha256").update(original).digest("hex");
const html = original.toString("utf8"),
  start = html.indexOf("<main>"),
  end = html.lastIndexOf('<div id="progress">');
assert(
  start > 0 && end > start && html.includes("<title>PixVoxa â€¢ "),
  "Expected a PixVoxa presentation download",
);
const content = html.slice(start + 6, end);
if (mode === "unpack") {
  mkdirSync(dir, { mode: 0o700 });
  const media = new Map();
  const slides = content.replace(
    / src="data:image\/(webp|png|jpeg);base64,([A-Za-z0-9+/=]+)"/g,
    (_, ext, data) => {
      const key = createHash("sha256").update(data).digest("hex");
      if (!media.has(key)) {
        const name = "image-" + (media.size + 1) + "." + ext;
        write(join(dir, name), Buffer.from(data, "base64"));
        media.set(key, name);
      }
      return ' src="' + media.get(key) + '"';
    },
  );
  write(join(dir, "base.sha256"), digest);
  write(
    join(dir, "slides.html"),
    slides.replaceAll("</section><section", "</section>\n<section"),
  );
  console.log(
    JSON.stringify({
      slides: slides.split("<section ").length - 1,
      images: media.size,
    }),
  );
} else {
  assert(lstatSync(dir).isDirectory(), "Use the unpacked directory");
  assert.equal(
    read(join(dir, "base.sha256"), 64).toString(),
    digest,
    "Base file changed",
  );
  const body = read(join(dir, "slides.html"), 5 * 1024 ** 2)
    .toString("utf8")
    .replaceAll("</section>\n<section", "</section><section");
  const pages = body.match(/<section\s/g)?.length || 0;
  assert(pages >= 1 && pages <= 40, "Use 1â€“40 slides");
  assert(
    !/<(?:script|iframe|style|html|body|head|link|meta|svg|object|form|a|video|audio)\b|\son\w+\s*=|url\s*\(/i.test(
      body,
    ),
    "Only static slide content is supported",
  );
  let size = Buffer.byteLength(body);
  const embedded = body.replace(/ src="([^"]*)"/g, (_, file) => {
    assert(
      /^image-[1-9][0-9]{0,3}\.(png|webp|jpeg)$/.test(file),
      "Use image-N.png, .webp or .jpeg from the same directory",
    );
    const bytes = read(join(dir, file), 30 * 1024 ** 2);
    const ext = file.split(".").pop();
    const actual =
      bytes.toString("ascii", 8, 12) === "WEBP"
        ? "webp"
        : bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
          ? "png"
          : bytes.subarray(0, 3).toString("hex") === "ffd8ff"
            ? "jpeg"
            : "";
    assert.equal(actual, ext, "Image format and extension must agree");
    size += 4 * Math.ceil(bytes.length / 3);
    assert(size <= max, "HTML too large");
    return (
      ' src="data:image/' + ext + ";base64," + bytes.toString("base64") + '"'
    );
  });
  const packed = html.slice(0, start + 6) + embedded + html.slice(end);
  assert(Buffer.byteLength(packed) <= max, "HTML too large");
  write(output, packed);
  console.log(JSON.stringify({ pages, byteSize: Buffer.byteLength(packed) }));
}
