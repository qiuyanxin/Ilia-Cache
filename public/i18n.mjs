import zh from './messages-zh.mjs';
import en from './messages-en.mjs';

const messages = { 'zh-CN': zh, en };
// Current UI callers can still pass a Chinese label while migrating to message IDs.
const legacyKeys = new Map(Object.entries(zh).map(([key, label]) => [label, key]));

export const locales = { en: 'English', 'zh-CN': '简体中文' };
const storageKey = 'ilia-workspace-locale';

function supportedLocale(value) {
  if (value === 'zh') return 'zh-CN';
  return Object.hasOwn(locales, value) ? value : undefined;
}

// Published Markdown URLs without a language parameter still denote Chinese.
export function resolveWorkspaceLocale(requested, saved) {
  return supportedLocale(requested) ?? supportedLocale(saved) ?? 'zh-CN';
}

export function initialWorkspaceLocale(requested, saved) {
  return supportedLocale(requested) ?? supportedLocale(saved) ?? 'en';
}

export function currentLocale() {
  return resolveWorkspaceLocale(globalThis.document?.documentElement?.lang);
}

export function translate(locale, key, values = {}) {
  const id = Object.hasOwn(zh, key) ? key : legacyKeys.get(key);
  const dictionary = messages[resolveWorkspaceLocale(locale)];
  const text = id ? dictionary[id] ?? zh[id] : String(key ?? '');
  return text.replace(/\{(\w+)\}/g, (placeholder, name) =>
    Object.hasOwn(values, name) ? String(values[name]) : placeholder);
}

// Server renderers pass their request locale. Browser renderers inherit the document language.
export function translator(locale = currentLocale()) {
  return (key, values) => translate(locale === 'zh' ? 'zh-CN' : locale, key, values);
}

export function t(key, values) {
  return translate(currentLocale(), key, values);
}

/** Translate only the initial, static application shell before saved content is mounted. */
export function initializeWorkspaceLocale() {
  const params = new URL(location.href).searchParams;
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch {}
  const locale = initialWorkspaceLocale(params.get('lang'), saved);
  document.documentElement.lang = locale;

  for (const node of document.querySelectorAll('[data-i18n]')) {
    node.textContent = translate(locale, node.getAttribute('data-i18n'));
  }
  for (const attribute of ['aria-label', 'title', 'placeholder']) {
    const keyAttribute = 'data-i18n-' + attribute;
    for (const node of document.querySelectorAll('[' + keyAttribute + ']')) {
      node.setAttribute(attribute, translate(locale, node.getAttribute(keyAttribute)));
    }
  }
}

export function createWorkspaceLanguageControl() {
  const label = document.createElement('label');
  label.className = 'workspace-language';
  label.textContent = t('workspace.language');
  const select = document.createElement('select');
  select.id = 'workspace-language';
  select.setAttribute('aria-label', t('workspace.language'));
  for (const [locale, name] of Object.entries(locales)) {
    const option = document.createElement('option');
    option.value = locale;
    option.lang = locale;
    option.textContent = name;
    select.append(option);
  }
  select.value = currentLocale();
  select.addEventListener('change', () => {
    const locale = resolveWorkspaceLocale(select.value);
    try { localStorage.setItem(storageKey, locale); } catch {}
    const url = new URL(location.href);
    url.searchParams.set('lang', locale);
    location.replace(url);
  });
  label.append(select);
  return label;
}
