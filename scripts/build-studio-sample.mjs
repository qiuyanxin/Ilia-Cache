// Export the reviewed demo set only. No workspace records or configuration.
import { build } from "esbuild";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { items } from "../public/studio/items.mjs";

const dir = fileURLToPath(new URL("../public/studio/", import.meta.url));
const read = (name) => readFile(resolve(dir, name), "utf8");
const binary = async (name, type) =>
  "data:" +
  type +
  ";base64," +
  (await readFile(resolve(dir, name))).toString("base64");
const destination = process.argv[2];
if (!destination) throw Error("Provide an empty output directory.");
await mkdir(destination, { recursive: true });
if ((await readdir(destination)).length) throw Error("Provide an empty output directory.");
const offline = {};
for (const { key } of items) {
  const poster = "thumbs/" + key + ".jpg";
  offline[poster] = await binary(poster, "image/jpeg");
  for (const ext of ["html", "txt"]) {
    const file = "examples/" + key + "." + ext;
    offline[file] = await read(file);
  }
}
for (const name of ["Bodoni", "Italic"]) {
  const path = "fonts/" + name + ".ttf";
  offline[path] = await binary(path, "font/ttf");
}
offline["fonts/OFL.txt"] = await read("fonts/OFL.txt");
const bundle = await build({
  entryPoints: [resolve(dir, "studio.mjs")],
  write: false,
  bundle: true,
  format: "iife",
  target: "es2022",
});
const output = (await read("index.html"))
  .replace(
    "../cache-deer-3d.png",
    await binary("../cache-deer-3d.png", "image/png"),
  )
  .replace(
    /<link rel="stylesheet" href="studio\.css"\s*\/?>/,
    "<style>" + (await read("studio.css")) + "</style>",
  )
  .replace(
    '<script type="module" src="studio.mjs"></script>',
    () =>
      "<script>globalThis.iliaOffline=" +
      JSON.stringify(offline).replaceAll("<", "\\u003c") +
      ";\n" +
      bundle.outputFiles[0].text +
      "</script>",
  );
if (!output.includes("globalThis.iliaOffline=") || !output.includes("<style>"))
  throw Error("Failed to inline studio assets.");
await writeFile(resolve(destination, "Ilia-Studio.html"), output, { flag: "wx" });
