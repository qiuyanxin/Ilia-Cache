import { messages } from './i18n-messages.mjs';

export const locales = { 'zh-CN': '简体中文', en: 'English', it: 'Italiano' };
const storageKey = 'ilia-workspace-locale';

export function resolveWorkspaceLocale(requested, saved) {
  return [requested, saved].find(locale => Object.hasOwn(locales, locale)) || 'zh-CN';
}

export function currentLocale() {
  return resolveWorkspaceLocale(globalThis.document?.documentElement?.lang);
}

export function translate(locale, key, values = {}) {
  const entry = Object.hasOwn(messages, key) ? messages[key] : undefined;
  const text = (locale === 'en' ? entry?.[0] : locale === 'it' ? entry?.[1] : undefined) ?? String(key ?? '');
  return text.replace(/\{(\w+)\}/g, (placeholder, name) =>
    Object.hasOwn(values, name) ? String(values[name]) : placeholder);
}

export function t(key, values) {
  return translate(currentLocale(), key, values);
}

/** Translate only the initial, static application shell before saved content is mounted. */
export function initializeWorkspaceLocale() {
  const params = new URL(location.href).searchParams;
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch {}
  const locale = resolveWorkspaceLocale(params.get('lang'), saved);
  document.documentElement.lang = locale;
  if (locale === 'zh-CN') return;

  for (const root of document.querySelectorAll('.sidebar, .topbar, #library, #learning, #editor')) {
    for (const node of root.querySelectorAll('*')) {
      for (const attr of ['aria-label', 'title', 'placeholder']) {
        const original = node.getAttribute(attr);
        if (original) node.setAttribute(attr, t(original));
      }
      for (const child of node.childNodes) {
        if (child.nodeType !== Node.TEXT_NODE) continue;
        const original = child.textContent.trim();
        if (original) child.textContent = child.textContent.replace(original, () => t(original));
      }
    }
  }
}

export function createWorkspaceLanguageControl() {
  const label = document.createElement('label');
  label.className = 'workspace-language';
  label.textContent = t('语言');
  const select = document.createElement('select');
  select.id = 'workspace-language';
  select.setAttribute('aria-label', t('语言'));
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
