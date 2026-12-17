import { t } from './i18n.mjs';
import { decorateClearInputs } from "./input-clear.mjs";
import { decorateDropdowns } from "./native-controls.mjs";
import { spring, MOTION } from "./springs.mjs";
import { installWorkspaceDock } from "./workspace-dock.mjs";
import { installWorkspaceSearch } from "./workspace-search.mjs";

const $ = (selector) => document.querySelector(selector);


/**
 * Mount shared interactions once on a native workspace document.
 * The host supplies dock actions and optionally a theme setter, backup elements,
 * and the capture dialog and shortcut. Search focuses the visible native input by default.
 */
export function installWorkspaceChrome({
  dockActions = [{ id: "search", icon: "search", label: t('搜索') }],
  initialDockAction = dockActions[0]?.id,
  initialBreadcrumb = t('网站'),
  setTheme,
  backupControls,
  languageControl,
  openCapture,
  captureDialog,
  onMissingSearch,
} = {}) {
  const smallScreen = matchMedia('(max-width: 699px)');
  function storedSidebarState() {
    try { return localStorage.getItem("ilia-sidebar-compact") === "true"; } catch { return false; }
  }
  const fallbackMenu = $(".workspace-menu-fallback input");
  const transferFocus = fallbackMenu && document.activeElement === fallbackMenu;
  let compact = smallScreen.matches ? !fallbackMenu?.checked : storedSidebarState();
  let activeCopy = null;
  $(".brand-sub")?.remove();
  const sidebar = $(".sidebar");
  sidebar.classList.toggle("is-compact", compact);
  const toggle = document.createElement("button");
  toggle.id = "sidebar-collapse";
  toggle.textContent = compact ? t('展开') : t('收起');
  toggle.setAttribute("aria-label", compact ? t('展开导航') : t('收起导航'));
  toggle.setAttribute("aria-expanded", String(!compact));
  sidebar.prepend(toggle);
  const W = spring(compact ? 56 : 160, MOTION.sidebar, (x) => {
    document.documentElement.style.setProperty("--side", x + "px");
    sidebar.style.width = x + "px";
  });
  let labelSprings = [];
  function animateLabels(open) {
    labelSprings.forEach((s) => s.destroy());
    labelSprings = [
      ...sidebar.querySelectorAll("#navigation [data-view] .nav-label"),
    ].map((el, i) => {
      const s = spring(open ? 0 : 1, MOTION.label, (x) => {
        el.style.opacity = Math.max(0, Math.min(1, x));
        el.style.transform = `translateX(${(1 - x) * -10}px)`;
      });
      if (open) setTimeout(() => s.set(1), 60 + i * 40);
      else s.set(0);
      return s;
    });
  }
  function setCompact(value) {
    compact = value;
    sidebar.classList.toggle("is-compact", compact);
    W.set(compact ? 56 : 160);
    toggle.textContent = smallScreen.matches ? t(compact ? 'menu.open_navigation' : 'menu.close_navigation') : t(compact ? '展开' : '收起');
    toggle.setAttribute("aria-label", t(compact ? '展开导航' : '收起导航'));
    toggle.setAttribute("aria-expanded", String(!compact));
    if (!smallScreen.matches) {
      try { localStorage.setItem("ilia-sidebar-compact", String(compact)); } catch {}
    }
    animateLabels(!compact);
  }
  toggle.onclick = () => setCompact(!compact);
  smallScreen.addEventListener('change', () => setCompact(smallScreen.matches || storedSidebarState()));
  sidebar.addEventListener('click', event => {
    if (smallScreen.matches && !compact && event.target.closest('#navigation [data-view]')) setCompact(true);
  });
  if (smallScreen.matches) setCompact(compact);
  fallbackMenu?.closest('label')?.remove();
  if (transferFocus) toggle.focus({ preventScroll: true });
  $(".workspace-label")?.remove();
  // Move the highlight with the active navigation row.
  const highlight = document.createElement("span");
  highlight.className = "sidebar-highlight";
  $("#navigation").prepend(highlight);
  let y0 = 0;
  const Y = spring(
    0,
    MOTION.highlight,
    (x) => (highlight.style.transform = `translateY(${x}px)`),
  );
  function rollLabel(button) {
    const label = button.querySelector(".nav-label");
    if (!label || label.dataset.rolled) return;
    const text = label.textContent;
    label.dataset.rolled = "true";
    label.dataset.text = text;
    label.textContent = "";
    label.setAttribute("aria-hidden", "true");
    const letters = [...text].map((ch) => {
      const c = document.createElement("span");
      c.className = "nav-roll-letter";
      c.innerHTML = "<span><i></i><i></i></span>";
      c.querySelectorAll("i").forEach((i) => (i.textContent = ch));
      label.append(c);
      const inner = c.firstChild;
      return spring(
        0,
        MOTION.rollLink,
        (x) => (inner.style.transform = `translateY(${-50 * x}%)`),
      );
    });
    let over = false;
    const roll = (on) => {
      over = on;
      letters.forEach((s, i) =>
        setTimeout(() => {
          if (over === on) s.set(on ? 1 : 0);
        }, i * 30),
      );
    };
    button.addEventListener("pointerenter", () => roll(true));
    button.addEventListener("pointerleave", () => roll(false));
    button.addEventListener("focus", () => roll(true));
    button.addEventListener("blur", () => roll(false));
  }
  const nav = $("#navigation");
  function decorateNav() {
    if (!highlight.isConnected) nav.prepend(highlight);
    nav.querySelectorAll("[data-view]").forEach((b) => {
      const key = b.dataset.view,
        label = b.querySelector("span:nth-child(2)");
      if (label) label.classList.add("nav-label");
      const first = b.querySelector("span:first-child");
      if (first && !first.classList.contains("nav-label") && !(b instanceof HTMLAnchorElement))
        first.hidden = true;
      b.setAttribute(
        "aria-label",
        b.querySelector(".nav-label")?.dataset.text ||
          b.querySelector(".nav-label")?.textContent ||
          key,
      );
      rollLabel(b);
    });
    if (compact)
      nav
        .querySelectorAll(".nav-label")
        .forEach((l) => (l.style.opacity = "0"));
  }

  function positionNavHighlight() {
    const active = nav.querySelector("[data-view].active");
    if (active) {
      highlight.style.height = active.offsetHeight + "px";
      Y.set(active.offsetTop);
      if (!y0) {
        Y.jump(active.offsetTop);
        y0 = 1;
      }
    }
  }
  new MutationObserver((changes) => {
    if (changes.some(change => change.type === "childList" && change.target === nav)) {
      decorateNav();
      positionNavHighlight();
    } else if (changes.some(change => change.type === "attributes")) {
      positionNavHighlight();
    }
  }).observe(nav, {
    childList: true, subtree: true, attributeFilter: ["aria-current"],
  });
  decorateNav();
  positionNavHighlight();

  const search = installWorkspaceSearch({ onMissingSearch });
  const focusSearch = search.focus;
  const setDockPage = installWorkspaceDock($(".topbar"), {
    dockActions, initialDockAction, initialBreadcrumb, focusSearch, captureDialog,
  });
  if (setTheme || backupControls || languageControl) installSettings({ setTheme, backupControls, languageControl });
  document.addEventListener(
    "keydown",
    (e) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.key.toLowerCase() === "k") {
        e.preventDefault();
        e.stopImmediatePropagation();
        focusSearch();
      }
      if (openCapture && e.key.toLowerCase() === "j") {
        e.preventDefault();
        openCapture();
      }
    },
    true,
  );
  function decorateInputs() {
    search.refresh();
    document
      .querySelectorAll(
        "input:not([type=file]):not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]),textarea,select",
      )
      .forEach((input) => {
        input.classList.add("command-field");
        if (input.dataset.pressBound) return;
        input.dataset.pressBound = "true";
        const p = spring(1, MOTION.commandPress, (x) =>
          input.style.setProperty("--field-scale", x),
        );
        input.addEventListener("pointerdown", () => {
          if (document.activeElement !== input) p.set(0.995);
        });
        for (const type of ["pointerup", "pointercancel", "blur"])
          input.addEventListener(type, () => p.set(1));
      });
  }
  // Copy Button port; animate only after the real clipboard write succeeds.
  function decorateCopies() {
    document.querySelectorAll("button").forEach((b) => {
      if (
        b.dataset.copyUi || b.hasAttribute("data-copy-loaded") ||
        b.hasAttribute("data-open-component") ||
        !/^(复制|Copy(?:\s|$))/.test(b.textContent.trim())
      )
        return;
      const label = b.textContent.trim();
      b.dataset.copyUi = "true";
      b.setAttribute("aria-label", label);
      b.classList.add("animated-copy");
      b.innerHTML =
        `<span class="copy-roll"><span><i></i><i>${t('已复制')}</i></span></span>`;
      b.querySelector(".copy-roll i").textContent = label;
      b.addEventListener("pointerdown", () => (activeCopy = b));
      b.addEventListener("click", () => (activeCopy = b));
    });
  }
  function copyFeedback(button) {
    if (!button?.isConnected || !button.matches(".animated-copy")) return;
    const roll = button.querySelector(".copy-roll");
    if (!roll) return;
    const words = roll.firstChild,
      [a, b] = words.children,
      width = spring(
        a.scrollWidth,
        MOTION.copyWidth,
        (x) => (roll.style.width = Math.max(0, x) + "px"),
      ),
      r = spring(
        0,
        MOTION.copyRoll,
        (x) => (words.style.transform = `translateY(${-20 * x}px)`),
      );
    r.set(1);
    width.set(b.scrollWidth);
    setTimeout(() => {
      r.set(0);
      width.set(a.scrollWidth);
    }, 1800);
  }
  document.addEventListener("ilia:copied", () => copyFeedback(activeCopy));
  let scheduled = false;
  function refresh() {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      decorateInputs();
      decorateClearInputs();
      decorateDropdowns();
      decorateCopies();
    });
  }
  new MutationObserver(refresh).observe(document.body, {
    childList: true,
    subtree: true,
  });
  refresh();
  return { refresh, focusSearch, setDockPage };
}

function installSettings({ setTheme, backupControls, languageControl }) {
  // Stack Panel: push/pop pages, a 0.3 parallax and the source 0.42/0.38 timings.
  const bottom = $(".sidebar-bottom");
  const { exportButton, importLabel } = backupControls || {};
  bottom.replaceChildren();
  const settings = document.createElement("button");
  settings.id = "stack-settings";
  settings.innerHTML = `<span>${t('设置')}</span>`;
  bottom.append(settings);
  const stack = document.createElement("div");
  stack.id = "settings-stack";
  stack.hidden = true;
  document.body.append(stack);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  function markThemeChoices() {
    const theme = document.documentElement.dataset.theme;
    stack.querySelectorAll("[data-theme-choice]").forEach((button) => {
      const selected = button.dataset.themeChoice === theme;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }
  if (setTheme) new MutationObserver(markThemeChoices).observe(document.documentElement, {
    attributes: true, attributeFilter: ["data-theme"],
  });
  const stackFrames = (from, to, duration) => {
    const frames = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40,
        p =
          (1 - (1 + 9.233 * t) * Math.exp(-9.233 * t)) /
          (1 - (1 + 9.233) * Math.exp(-9.233));
      frames.push({
        transform: `translateX(${from + (to - from) * p}px)`,
        offset: t,
      });
    }
    return { frames, options: { duration, fill: "forwards" } };
  };
  let stackPage = "root";
  function renderStack(page = "root", back = false) {
    const previous = stack.querySelector(".stack-content:last-child");
    stack.querySelectorAll(".stack-content").forEach((el) => {
      if (el !== previous) el.remove();
    });
    const title = { root: t('设置'), backup: t('备份'), theme: t('外观') }[page];
    stackPage = page;
    const body = document.createElement("section");
    body.className = "stack-content";
    if (page === "root")
      body.innerHTML =
        (backupControls
          ? `<button data-stack="backup">${t('备份')}` + "</button>"
          : "") +
        (setTheme
          ? `<button data-stack="theme">${t('外观')}` + "</button>"
          : "");
    if (page === "root" && languageControl) body.append(languageControl());
    if (page === "backup") {
      exportButton.innerHTML = `<span>${t('导出备份')}</span>`;
      importLabel.firstChild.textContent = t('导入备份');
      body.append(exportButton, importLabel);
    }
    if (page === "theme")
      body.innerHTML =
        `<button data-theme-choice="light">${t('白色')}` +
        `</button><button data-theme-choice="dark">${t('黑色')}` +
        "</button>";
    if (!stack.querySelector(".stack-heading"))
      stack.innerHTML =
        `<div class="stack-heading"><button id="stack-back" aria-label="${t('返回')}">` +
        t('返回') +
        `</button><h3></h3><button id="stack-close" aria-label="${t('关闭设置')}">` +
        t('关闭') +
        '</button></div><div class="stack-body"></div>';
    const container = stack.querySelector(".stack-body");
    container.append(body);
    stack.querySelector("h3").textContent = title;
    stack.querySelector("#stack-back").hidden = page === "root";
    if (previous && reduceMotion.matches) previous.remove();
    else if (previous) {
      previous.inert = true;
      previous.style.position = "absolute";
      previous.style.inset = "0";
      const width = container.clientWidth,
        move = stackFrames(back ? -width * 0.3 : width, 0, back ? 340 : 420);
      body.animate(move.frames, move.options);
      const under = stackFrames(
        0,
        back ? width : -width * 0.3,
        back ? 340 : 420,
      );
      previous
        .animate(under.frames, under.options)
        .finished.then(() => previous.remove());
    }
    container.style.height = body.offsetHeight + "px";
    stack.querySelector("#stack-back").onclick = () =>
      renderStack("root", true);
    stack.querySelector("#stack-close").onclick = () => (stack.hidden = true);
    body
      .querySelectorAll("[data-stack]")
      .forEach((b) => (b.onclick = () => renderStack(b.dataset.stack)));
    body.querySelectorAll("[data-theme-choice]").forEach((b) => {
      b.onclick = () => setTheme(b.dataset.themeChoice);
    });
    markThemeChoices();
  }
  settings.onclick = () => {
    stack.hidden = !stack.hidden;
    if (!stack.hidden) renderStack("root");
  };
  stack.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      if (stackPage !== "root") renderStack("root", true);
      else stack.hidden = true;
    }
  });
}
