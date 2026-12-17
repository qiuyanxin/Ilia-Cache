import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { sizePreview } from "../public/studio/files.mjs";
import { categories, items, componentExamples } from "../public/studio/items.mjs";

test("studio entries cover the categories with distinct IDs and locally runnable examples", async () => {
  assert.equal(new Set(items.map((i) => i.id)).size, items.length);
  assert.equal(new Set(items.map((i) => i.key)).size, items.length);
  assert.deepEqual(
    new Set(items.map((i) => i.category)),
    new Set(Object.keys(categories).filter((c) => c !== "All")),
  );
  for (const { key, url } of items) {
    assert.match(key, /^[a-z]+$/);
    assert.equal(new URL(url).protocol, "https:");
    const prompt = await readFile(
      "public/studio/examples/" + key + ".txt",
      "utf8",
    );
    assert.ok(prompt.trim(), key);
    assert.doesNotMatch(prompt, /https?:\/\//i, key);
    const code = await readFile(
      "public/studio/examples/" + key + ".html",
      "utf8",
    );
    assert.doesNotMatch(
      code,
      /(?:src\s*=|url\()\s*["']?(?:https?:)?\/\/|\bfetch\s*\(/i,
      key,
    );
    if (key === "compare")
      assert.match(code, /Copyright \(c\) 2026 Lorenzo Cabra/);
  }
});
test("independent switch prompts carry the same offline interaction as the preview", async () => {
  for (const id of [
    "interaction-anandita-toggle",
    "interaction-teymr-soft-slider",
    "interaction-dolza-prismatic",
    "interaction-dolza-water",
    "interaction-astronaut-reading",
    "interaction-astronaut-world",
  ]) {
    const item = componentExamples.find((row) => row.id === id);
    assert.ok(item, id);
    const base = "public/studio/examples/" + item.key;
    const [html, prompt] = await Promise.all([
      readFile(base + ".html", "utf8"),
      readFile(base + ".txt", "utf8"),
    ]);
    const document = prompt.match(/^```html\n([\s\S]+?)\n```$/m);
    assert.equal(document?.[1], html.trim(), id);
  }
});

test("single file export includes every prompt, preview, poster and font notice", async (t) => {
  const out = await mkdtemp(join(tmpdir(), "ilia-studio-"));
  t.after(() => rm(out, { recursive: true, force: true }));
  execFileSync(process.execPath, ["scripts/build-studio-sample.mjs", out]);
  const page = await readFile(join(out, "Ilia-Studio.html"), "utf8");
  assert.throws(
    () => execFileSync(process.execPath, ["scripts/build-studio-sample.mjs", out], { stdio: "pipe" }),
    /empty output directory/,
  );
  assert.equal(await readFile(join(out, "Ilia-Studio.html"), "utf8"), page);
  assert.doesNotMatch(page, /src="studio\.mjs"|href="studio\.css"|src="\.\.\//);
  const files = JSON.parse(
    page.split("globalThis.iliaOffline=")[1].split(";\n")[0],
  );
  for (const { key } of items) {
    for (const ext of ["txt", "html"]) {
      const name = "examples/" + key + "." + ext;
      assert.equal(
        files[name],
        await readFile("public/studio/" + name, "utf8"),
      );
    }
    assert.match(files["thumbs/" + key + ".jpg"], /^data:image\/jpeg;base64,/);
  }
  assert.match(files["fonts/OFL.txt"], /SIL OPEN FONT LICENSE/);
  for (const name of ["Bodoni", "Italic"])
    assert.match(files["fonts/" + name + ".ttf"], /^data:font\/ttf;base64,/);
});

test("workbench search finds implementations without rewriting the saved record", async () => {
  const { searchableRecords, implementationFor } = await import("../public/studio/workbench.mjs");
  const { browseComponentRecords, appearsInComponentBrowse } = await import("../public/component-browse.mjs");
  const seed = JSON.parse(await readFile("public/seed.json", "utf8"));
  const records = seed.filter(({ id }) => implementationFor(id));
  const { isComponentRecord } = await import("../public/component-taxonomy.mjs");
  const inDirectory = seed.filter(row => isComponentRecord(row) && appearsInComponentBrowse(row));
  assert.deepEqual(
    new Set(componentExamples.map(item => item.id)),
    new Set(inDirectory.map(row => row.id)),
    "Every browsable component needs its own Studio implementation",
  );
  assert.equal(implementationFor("reactbits-particles").key, "particles");
  assert.equal(records.find(r => r.id === "reactbits-particles").sourcePolicy, "official-source-only");
  const original = structuredClone(records);
  assert.equal(searchableRecords(records, ""), records);
  for (const { id, name } of records) {
    for (const query of [name, implementationFor(id).title, "Ilia Prompt"]) {
      const matches = browseComponentRecords(searchableRecords(records, query), { query });
      assert.ok(matches.some((record) => record.id === id), query);
    }
  }
  assert.deepEqual(records, original);
});

test("AI video styles have English titles, captions and searchable descriptions", async () => {
  const { localizedRecord, localizedSearchFields } = await import("../public/catalog-i18n.mjs");
  const styles = JSON.parse(await readFile("public/design-styles.json", "utf8"));
  const videos = styles.filter((style) => style.group === "AI 视频画风");
  assert.equal(videos.length, 13);
  for (const style of videos) {
    const shown = localizedRecord(style, "en");
    assert.equal(shown.group, "AI video styles");
    assert.equal(shown.name, style.english);
    assert.doesNotMatch(shown.description, /\p{Script=Han}/u);
    assert.ok([...localizedSearchFields(style)].includes(shown.description));
    assert.equal(localizedRecord(style, "zh-CN").name, style.name);
    for (const { alt } of style.references) {
      assert.doesNotMatch(localizedRecord({ name: alt }, "en").name, /\p{Script=Han}/u);
    }
  }
});

test("sized examples reserve space on both layouts and clear it when navigating", () => {
  const values = new Map();
  const stage = {
    classList: { toggle: (key, value) => values.set(key, value) },
    style: { setProperty: (key, value) => values.set(key, value) },
  };
  const byId = (id) => componentExamples.find((item) => item.id === id);
  sizePreview(stage, byId("reactbits-flying-posters"));
  assert.equal(values.get("--preview-height"), "498px");
  assert.equal(values.get("--mobile-height"), "498px");
  sizePreview(stage, byId("reactbits-particles"));
  assert.equal(values.get("--preview-height"), "598px");
  assert.equal(values.get("--mobile-height"), "538px");
  for (const next of [{}, { previewHeight: 300, mobileHeight: "12px" }]) {
    sizePreview(stage, next);
    assert.equal(values.get("ilia-sized"), false);
    assert.equal(values.get("--preview-height"), "");
    assert.equal(values.get("--mobile-height"), "");
  }
});

test("Kash pack rebuild keeps both English preview paths in sync", async (t) => {
  const out = await mkdtemp(join(tmpdir(), "ilia-pack-"));
  t.after(() => rm(out, { recursive: true, force: true }));
  const dir = "public/motion/kash-card-pack/";
  const target = join(out, "preview.html");
  execFileSync(process.execPath, [
    dir + "builds/kash-series/complete/build-offline.mjs", "--preview", target,
  ]);
  const html = await readFile(target, "utf8");
  const pack = componentExamples.find((item) => item.id === "ilia-kash-card-pack");
  assert.ok(pack);
  for (const file of [
    dir + "preview.html",
    "public/studio/examples/" + pack.key + ".html",
  ]) {
    const saved = await readFile(file, "utf8");
    assert.ok(saved === html, "Regenerate " + file + " from the pack source");
  }
  assert.match(html, /<html lang="en">/);
  assert.match(html, /Draw three cards/);
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /data:font\/woff2;base64,/);
  assert.match(html, /SIL OPEN FONT LICENSE/);
  assert.match(html, /Shohei Ohtaki/);
  assert.doesNotMatch(html, /<link\b[^>]*href=|<script\b[^>]*src=/i);
});

test("offline license attachments decode to the exact registered documents", async () => {
  for (const id of ["interaction-argyle-switch", "interaction-mahozad-theme", "paper-shaders"]) {
    const { files } = JSON.parse(await readFile("public/component-packages/" + id + ".json", "utf8"));
    const { key } = componentExamples.find((item) => item.id === id);
    const prompt = await readFile("public/studio/examples/" + key + ".txt", "utf8");
    const notices = files.filter(({ name }) => ["LICENSE", "NOTICE"].includes(name));
    assert.equal(notices.length, id === "paper-shaders" ? 2 : 1);
    const docs = [...prompt.matchAll(/^(LICENSE|NOTICE) \(gzip, Base64\)\nSHA-256 ([\da-f]{64})\n\x60{3}text\n([\w+/=]+)\n\x60{3}$/gm)];
    assert.equal(docs.length, notices.length, id);
    for (const { name, content } of notices) {
      const doc = docs.find((match) => match[1] === name);
      assert.ok(doc, id + " " + name);
      const bytes = gunzipSync(Buffer.from(doc[3], "base64"));
      assert.equal(createHash("sha256").update(bytes).digest("hex"), doc[2]);
      assert.deepEqual(bytes, Buffer.from(content));
    }
  }
});

test("the old Liquid Glass address also serves the local artwork and a pinned script", async (t) => {
  const { buildMikeLiquidGlassPreview } = await import("../scripts/build-public-previews.mjs");
  const out = await mkdtemp(join(tmpdir(), "ilia-glass-"));
  t.after(() => rm(out, { recursive: true, force: true }));
  const page = await readFile(await buildMikeLiquidGlassPreview(out), "utf8");
  const saved = "public/component-public-previews/codepen/mike-liquid-glass.html";
  assert.ok(page === (await readFile(saved, "utf8")), "Regenerate " + saved);
  const item = componentExamples.find(({ id }) => id === "interaction-research-mike-x-glass");
  const studio = await readFile("public/studio/examples/" + item.key + ".html", "utf8");
  const script = studio.match(/<script>([\s\S]*?)<\/script>/)[1];
  const hash = createHash("sha256").update(script.replace(/\r\n?/g, "\n")).digest("base64");
  assert.ok(page.includes("script-src 'sha256-" + hash + "'"));
  assert.match(page, /default-src 'none'/);
  assert.doesNotMatch(page, /<img\b|<iframe\b|i\.ibb\.co|\bfetch\s*\(/i);
  assert.ok(page.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, "") === studio);
});
