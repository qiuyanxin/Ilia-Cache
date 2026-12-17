import { path, file, payload, sizePreview } from "./files.mjs";
import { icon } from "../icons.mjs";
import { bindButtonPress } from "../springs.mjs";
import { categories, items } from "./items.mjs";

const $ = (id) => document.getElementById(id);
const dialog = $("detail");
const query = $("query");
function read(key) {
  try {
    return localStorage.getItem("ilia-studio-" + key);
  } catch {
    return null;
  }
}
function store(key, value) {
  try {
    localStorage.setItem("ilia-studio-" + key, value);
  } catch {
    /* Session state remains usable. */
  }
}
const saved = new Set(
  items.filter((item) => read(item.key) === "saved").map((item) => item.key),
);
let chosen = "All",
  savedOnly = false,
  current,
  returnTo,
  group = [],
  request,
  objectURL;
const paths = {
  bookmark: "M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17 6 21Z",
  cross: "M6 6 18 18M6 18 18 6",
  next: "m9 5 7 7-7 7",
  back: "m15 5-7 7 7 7",
  copy: "M8 10Q8 8 10 8H19Q21 8 21 10V19Q21 21 19 21H10Q8 21 8 19ZM4 15Q3 15 3 13V5Q3 3 5 3H13Q15 3 15 5",
  download: "M12 3V15M7 10 12 15 17 10M4 15V19Q4 21 6 21H18Q20 21 20 19V15",
  moon: "M20.6 14A9 9 0 0 1 10 3.4 9 9 0 1 0 20.6 14Z",
  sun: "M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5",
  find: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16L21 21",
  check: "m4 12 5 5L20 6",
};
function symbol(name) {
  return paths[name]
    ? '<svg class="' +
        name +
        '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
        paths[name] +
        '"/></svg>'
    : icon(name);
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = symbol(el.dataset.icon)));
function theme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  $("theme").innerHTML = symbol(dark ? "sun" : "moon");
  $("theme").ariaLabel = dark ? "Switch to light mode" : "Switch to dark mode";
}
theme(
  read("theme") === "dark" ||
    (!read("theme") && matchMedia("(prefers-color-scheme: dark)").matches),
);
$("theme").onclick = () => {
  const dark = !document.documentElement.classList.contains("dark");
  theme(dark);
  store("theme", dark ? "dark" : "light");
};
const offline = globalThis.iliaOffline;
function pinState(button, item) {
  button.innerHTML = symbol("bookmark");
  button.ariaPressed = String(saved.has(item.key));
  button.ariaLabel = (saved.has(item.key) ? "Unsave " : "Save ") + item.title;
  button.onclick = () => {
    if (saved.has(item.key)) saved.delete(item.key);
    else saved.add(item.key);
    store(item.key, saved.has(item.key) ? "saved" : "");
    pinState(button, item);
    if (!dialog.open) paint();
  };
}
for (const [name, glyph] of Object.entries(categories)) {
  const button = document.createElement("button");
  button.innerHTML = symbol(glyph) + name;
  button.onclick = () => {
    chosen = name;
    paint();
    button.scrollIntoView({ inline: "nearest", block: "nearest" });
  };
  button.dataset.category = name;
  $("filters").append(button);
}
for (const item of items) {
  const el = document.createElement("article");
  el.id = "entry-" + item.key;
  el.innerHTML =
    '<button class="card"><span class="art"><img alt="" loading="lazy" width="800" height="500"></span><span class="meta"><b></b><small></small></span></button><button class="pin square"></button>';
  const image = el.querySelector("img"),
    src = path(item.key, "jpg");
  image.src = offline?.[src] || src;
  el.querySelector("b").textContent = item.title;
  el.querySelector("small").textContent = item.category;
  el.querySelector(".card").onclick = () => {
    returnTo = item.key;
    location.hash = item.key;
  };
  $("cards").append(el);
}
function paint() {
  for (const button of $("filters").children)
    button.ariaPressed = String(button.dataset.category === chosen);
  $("saved").ariaPressed = String(savedOnly);
  $("savedCount").textContent = saved.size || "";
  const words = query.value.trim().toLowerCase().split(/\s+/);
  group = items.filter((item) => {
    const text = [
      item.title,
      item.category,
      item.description,
      item.keywords,
      item.source,
    ]
      .join(" ")
      .toLowerCase();
    const visible =
      (!savedOnly || saved.has(item.key)) &&
      (chosen === "All" || item.category === chosen) &&
      words.every((w) => text.includes(w));
    const el = $("entry-" + item.key);
    el.hidden = !visible;
    pinState(el.querySelector(".pin"), item);
    return visible;
  });
  $("empty").hidden = group.length > 0;
  const noSave = savedOnly && !saved.size;
  $("empty").querySelector("h2").textContent = noSave
    ? "No saved designs yet"
    : "No matching designs";
  $("empty").querySelector("p").textContent = noSave
    ? "Use the bookmark beside a design to save it here."
    : "Try a different keyword or category.";
  $("results").textContent =
    group.length === 1 ? "1 design" : group.length + " designs";
}
function reset() {
  chosen = "All";
  savedOnly = false;
  query.value = "";
  paint();
}
$("reset").onclick = () => {
  reset();
  query.focus();
};
$("brand").onclick = () => {
  reset();
  scrollTo(0, 0);
};
$("saved").onclick = () => {
  savedOnly = !savedOnly;
  paint();
};
query.oninput = paint;
function dispose() {
  request?.abort();
  if (objectURL) URL.revokeObjectURL(objectURL);
  $("stage").replaceChildren();
  $("code").textContent = $("prompt").textContent = "";
  $("download").removeAttribute("href");
}
function updateFeedback(copied) {
  $("copy").innerHTML =
    symbol(copied ? "check" : "copy") +
    (copied ? "Copied" : "Copy Ilia Prompt");
  $("feedback").textContent = copied
    ? "Paste the prompt into your AI coding tool."
    : "";
}
async function show(item) {
  dispose();
  current = item;
  request = new AbortController();
  const { signal } = request;
  $("kind").innerHTML = symbol(categories[item.category]) + item.category;
  $("title").textContent = item.title;
  document.title = item.title + " · Ilia Cache";
  $("tip").textContent = item.hint;
  $("description").textContent = item.description;
  $("author").textContent = item.source;
  $("author").href = item.url;
  $("credit").textContent = item.credit;
  $("delivery").hidden = true;
  $("codePanel").hidden = true;
  $("copy").disabled = true;
  $("promptPanel").hidden = true;
  const promptName = path(item.key, "txt");
  file(promptName, signal)
    .then((text) => {
      if (signal.aborted) return;
      if (!text?.trim()) throw new Error(promptName);
      $("prompt").textContent = text.trim();
      $("copy").disabled = false;
      $("delivery").hidden = false;
      $("promptPanel").hidden = false;
    })
    .catch(() => {
      if (signal.aborted) return;
      $("delivery").hidden = false;
      const retry = document.createElement("button");
      retry.className = "secondary";
      retry.textContent = "Prompt unavailable. Retry";
      retry.onclick = () => show(item);
      $("feedback").replaceChildren(retry);
    });
  $("licensePanel").hidden = true;
  $("prev").disabled = $("next").disabled = group.length <= 1;
  pinState($("save"), item);
  dialog.querySelectorAll("details").forEach((el) => (el.open = false));
  updateFeedback(false);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = dialog.querySelector("section").scrollTop = 0;
  $("stage").dataset.sample = item.key;
  sizePreview($("stage"), item);
  $("stage").textContent = "Loading preview…";
  try {
    const { code, source, license } = await payload(item, signal);
    if (signal.aborted) return;
    const preview = document.createElement("iframe");
    preview.title = item.title + " interactive preview";
    preview.setAttribute("sandbox", "allow-scripts");
    preview.srcdoc = code;
    $("stage").replaceChildren(preview);
    $("codePanel").hidden = false;
    $("code").textContent = source;
    if (license) {
      $("licensePanel").hidden = false;
      $("license").textContent = license;
    }
    $("download").href = objectURL = URL.createObjectURL(
      new Blob([code], { type: "text/html;charset=utf-8" }),
    );
    $("download").download = "ilia-" + item.key + ".html";
    $("delivery").hidden = false;
  } catch (e) {
    if (signal.aborted) return;
    const retry = document.createElement("button");
    retry.className = "secondary";
    retry.textContent = "Preview unavailable. Retry";
    retry.onclick = () => show(item);
    const cover = document.createElement("img");
    cover.src = $("entry-" + item.key).querySelector("img").src;
    cover.alt = item.title + " static preview";
    $("stage").replaceChildren(cover);
    $("tip").replaceChildren(retry);
  }
}
$("copy").onclick = async () => {
  const { signal } = request;
  try {
    await navigator.clipboard.writeText($("prompt").textContent);
    if (signal.aborted) return;
    updateFeedback(true);
    setTimeout(() => {
      if (!signal.aborted) updateFeedback(false);
    }, 2800);
  } catch {
    if (signal.aborted) return;
    $("promptPanel").open = true;
    $("prompt").focus();
    const range = document.createRange();
    range.selectNodeContents($("prompt"));
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    $("feedback").textContent =
      "Copy the selected text with your device’s Copy command.";
  }
};
bindButtonPress($("copy"));
function step(delta) {
  const i = group.indexOf(current);
  if (group.length > 1)
    location.replace(
      "#" + group[(i + delta + group.length) % group.length].key,
    );
}
$("prev").onclick = () => step(-1);
$("next").onclick = () => step(1);
function dismiss() {
  if (returnTo) history.back();
  else {
    history.replaceState(null, "", location.pathname + location.search);
    route();
  }
}
$("close").onclick = dismiss;
dialog.oncancel = (e) => {
  e.preventDefault();
  dismiss();
};
dialog.onclick = (e) => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
    dismiss();
};
function route() {
  const item = items.find((it) => it.key === location.hash.slice(1));
  if (item) {
    if (!group.includes(item)) reset();
    show(item);
  } else if (dialog.open) {
    const key = returnTo || current.key;
    returnTo = null;
    dispose();
    dialog.close();
    paint();
    const el = $("entry-" + key);
    (el.hidden ? $("saved") : el.querySelector(".card")).focus({
      preventScroll: true,
    });
    document.title = "Design library · Ilia Cache";
  }
}
document.addEventListener("keydown", (e) => {
  if (
    !dialog.open &&
    e.key === "/" &&
    e.target !== query &&
    !e.metaKey &&
    !e.ctrlKey
  ) {
    e.preventDefault();
    query.focus();
  }
  if (dialog.open && e.key === "ArrowRight") step(1);
  if (dialog.open && e.key === "ArrowLeft") step(-1);
});
window.addEventListener("hashchange", route);
paint();
route();
