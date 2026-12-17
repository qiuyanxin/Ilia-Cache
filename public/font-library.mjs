import { showImplementation } from './studio/workbench.mjs';
import { currentLocale, t } from './i18n.mjs';
import { catalogLabel } from './catalog-i18n.mjs';
import { esc } from './favorite-button.mjs';
import { FONT_GROUPS, mountFontLibrary } from './font-library-view.mjs';
import { uploadFile } from './native-controls.mjs';

export function installFontLibrary(h) {
  const { getState, save, toast } = h;
  const page = document.createElement('main');
  page.id = 'font-library';
  page.hidden = true;
  document.querySelector('#collection-pages').after(page);

  let catalog;
  let showing = false;
  const load = fetch('/font-catalog.json').then(response => {
    if (!response.ok) throw new Error(t('字体目录加载失败'));
    return response.json();
  }).then(records => {
    if (!Array.isArray(records)) throw new Error(t('字体目录格式有误'));
    catalog = records;
    h.nav();
  }).catch(error => {
    toast(error.message || t('字体目录加载失败'));
  });

  function rows() {
    const state = getState();
    const removed = new Set(state.removedFontIds || []);
    return [...(state.customFonts || []), ...(catalog ?? [])].filter(font => !removed.has(font.id));
  }

  const favoriteIds = () => getState().favoriteFontIds || [];

  const view = mountFontLibrary(page, {
    isFavorite: font => favoriteIds().includes(font.id),
    isCollected: font => h.projects?.hasReference('font:' + font.id),
    getRecords: rows,
    onAdd: openAdd,
    onPreview: (dialog, font, openOriginal) => showImplementation(dialog, font.id, h.copy, openOriginal),
    showAdd: false,
    onDelete(font) {
      if (!confirm(`${t('删除字体')} ${font.name}？`)) return false;
      const state = getState();
      state.removedFontIds = [...new Set([...(state.removedFontIds || []), font.id])];
      save();
      h.nav();
      h.refreshFavorites?.();
      toast(t('已删除字体'));
      return true;
    },
    onCollect(font) {
      h.projects?.addReference({
        id: 'font:' + font.id, type: 'font', name: font.name, image: '', url: font.sourceUrl || '',
      });
    },
  });

  function openAdd(dialog) {
    dialog.innerHTML = `<form id="font-add-form">
      <div class="dialog-heading"><h2 id="font-add-title">${t('添加字体')}</h2><button type="button" data-close aria-label="${t('关闭')}">${t('关闭')}</button></div>
      <input name="name" required placeholder="${t('字体名称')}" aria-label="${t('字体名称')}">
      <input name="source" placeholder="${t('作者或来源简称')}" aria-label="${t('作者或来源')}">
      <input name="sourceUrl" type="url" placeholder="${t('来源链接 https://')}" aria-label="${t('来源链接')}">
      <select name="language" aria-label="${t('语言')}"><option value="中文">${t('中文')}</option><option value="英文">${t('英文')}</option></select>
      <select name="category" aria-label="${t('字体分类')}">${FONT_GROUPS.slice(3).map(group => `<option value="${esc(group)}">${esc(catalogLabel(group,currentLocale()))}</option>`).join('')}</select>
      <select name="commercial" aria-label="${t('授权')}"><option value="免费商用">${t('免费商用')}</option><option value="免费非商用">${t('免费非商用')}</option><option value="版权见来源">${t('版权见来源')}</option></select>
      <input name="previewUrl" type="url" placeholder="${t('Google Fonts CSS 链接（可选）')}" aria-label="${t('字体 CSS 链接')}">
      <label class="compact-file-control"><span>${t('上传字体文件 WOFF2 / WOFF / TTF / OTF')}</span><input name="file" type="file" accept=".woff2,.woff,.ttf,.otf" hidden></label>
      <button type="submit" class="primary full">${t('保存字体')}</button>
    </form>`;
    dialog.setAttribute('aria-labelledby', 'font-add-title');
    dialog.querySelector('form').onsubmit = async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = new FormData(form);
      const name = String(values.get('name')).trim();
      const file = form.elements.file.files[0];
      const submit = form.querySelector('button[type=submit]');
      if (!name || submit.disabled) return;
      submit.disabled = true;
      try {
        const fontUrl = file ? (await uploadFile(file, () => {})).url : '';
        const row = {
          id: 'custom-font-' + crypto.randomUUID(), name,
          source: String(values.get('source')).trim() || '自行添加',
          sourceUrl: String(values.get('sourceUrl')).trim(),
          category: values.get('category'), commercial: values.get('commercial'),
          chinese: values.get('language') === '中文',
          previewUrl: String(values.get('previewUrl')).trim(), fontUrl,
          localFamily: 'Ilia ' + name, note: '', created: new Date().toISOString(),
        };
        const state = getState();
        state.customFonts = [row, ...(state.customFonts || [])];
        save();
        h.nav();
        if (form.isConnected) dialog.close();
        view.refresh();
        toast(t('已加入字体库'));
      } catch (error) {
        toast(error.message || '字体上传失败');
      } finally {
        submit.disabled = false;
      }
    };
    dialog.showModal();
  }

  async function show() {
    showing = true;
    await load;
    if (!showing) return;
    for (const id of ['library', 'learning', 'component-library', 'collection-pages', 'projects-page', 'page-library', 'home-page', 'sources-page']) {
      document.getElementById(id)?.setAttribute('hidden', '');
    }
    page.hidden = false;
    document.querySelector('#breadcrumb').textContent = t('字体库');
    view.refresh();
    h.nav();
  }

  function leave() {
    showing = false;
    page.hidden = true;
  }

  return {
    show, leave, ready: load,
    add: () => view.add(),
    open: id => view.open(id),
    favoriteRows: () => rows().filter(font => favoriteIds().includes(font.id)),
    toggleFavorite(id) {
      if (!rows().some(font => font.id === id)) return;
      const ids = new Set(favoriteIds());
      const selected = !ids.has(id);
      if (selected) ids.add(id);
      else ids.delete(id);
      getState().favoriteFontIds = [...ids];
      save();
      if (showing) view.refresh();
      return selected;
    },
    count: () => catalog ? rows().length : undefined,
    get showing() { return showing; },
  };
}
