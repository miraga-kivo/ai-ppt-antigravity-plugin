import fs from "node:fs/promises";
import path from "node:path";
const [filePath, preparedPath] = process.argv.slice(2);
if (!filePath || !preparedPath)
  throw new Error(
    "Usage: node upload-file.mjs <local-file> <prepared-response.json>",
  );
const prepared = JSON.parse(await fs.readFile(preparedPath, "utf8"));
const value = prepared.data || prepared;
const target = new URL(value.upload.url);
if (target.protocol !== "https:" || target.username || target.password)
  throw new Error("Prepared upload must use HTTPS");
const bytes = await fs.readFile(filePath),
  form = new FormData();
for (const [key, field] of Object.entries(value.upload.fields))
  form.append(key, String(field));
form.append(
  "file",
  new Blob([bytes], {
    type: value.upload.fields["Content-Type"] || "application/octet-stream",
  }),
  path.basename(filePath),
);
const response = await fetch(target, {
  method: "POST",
  body: form,
  redirect: "error",
});
if (!response.ok) throw new Error(`Upload failed with HTTP ${response.status}`);
console.log(
  JSON.stringify({
    assetId: value.assetId,
    fileId: value.fileId,
    uploaded: true,
  }),
);
