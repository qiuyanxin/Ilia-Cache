const memory = new Map();
const offline = globalThis.iliaOffline;
export function path(key, ext) {
  return ext === "jpg"
    ? "thumbs/" + key + ".jpg"
    : "examples/" + key + "." + ext;
}
export async function file(name, signal) {
  if (offline) return offline[name];
  const res = await fetch("/studio/" + name, { signal });
  if (!res.ok) throw new Error(name);
  if (!name.endsWith(".ttf")) return res.text();
  const bytes = new Uint8Array(await res.arrayBuffer());
  return (
    "data:font/ttf;base64," +
    btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""))
  );
}
export async function payload(item, signal, read = file) {
  if (memory.has(item.key)) return memory.get(item.key);
  const font = item.key === "specimen";
  const [html, normal, italic, license] = await Promise.all([
    read(path(item.key, "html"), signal),
    ...(font
      ? ["fonts/Bodoni.ttf", "fonts/Italic.ttf", "fonts/OFL.txt"].map((f) =>
          file(f, signal),
        )
      : []),
  ]);
  const code = font
    ? html
        .replace("../fonts/Bodoni.ttf", normal)
        .replace("../fonts/Italic.ttf", italic) +
      "\n<!--\n" +
      license +
      "\n-->"
    : html;
  const source = font ? html : code;
  const result = { code, source, license };
  memory.set(item.key, result);
  return result;
}

// Some demos depend on the height of the viewport inside the iframe.
// Clear overrides when the standalone gallery reuses its stage for another item.
export function sizePreview(stage, { previewHeight, mobileHeight = previewHeight }) {
  const sized = [previewHeight, mobileHeight].every(
    (h) => Number.isSafeInteger(h) && h >= 160 && h <= 2048,
  );
  stage.classList.toggle("ilia-sized", sized);
  stage.style.setProperty("--preview-height", sized ? previewHeight + "px" : "");
  stage.style.setProperty("--mobile-height", sized ? mobileHeight + "px" : "");
}
