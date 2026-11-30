import { publicUrl } from './public-catalog.mjs';

const bundledFonts = new Map([
  ['guange-kai', { source: 'https://github.com/wainshine/guangeti', file: 'guange-kai-v1.7.3.woff2' }],
  ['xiangcui-chaoxisong', { source: 'https://github.com/Miiiller/Xiangcui-Chaoxisong', file: 'xiangcui-chaoxisong-w40.woff2' }],
  ['qiji-font', { source: 'https://github.com/LingDong-/qiji-font', file: 'qiji-combo-v0.0.4.woff2' }],
]);

const nonflowersNotice = '这是工笔花卉程序生成项目，不是字体家族。';

function names(values) {
  return Array.isArray(values) ? values.filter(value => typeof value === 'string' && value.trim()) : [];
}

/** 从 public/ 发布这组经核对的字体文件以及随附的版权和来源声明。 */
export const publicFontFiles = Object.freeze([
  ...[...bundledFonts.values()].map(font => 'fonts/' + font.file),
  'fonts/OFL-1.1.txt', 'fonts/Xiangcui-Chaoxisong-OFL-1.1.txt', 'fonts/QIJI-OFL-1.1.txt',
  'fonts/Source-Han-Serif-OFL-1.1.txt', 'fonts/SOURCES.md',
]);

/** 只从发布目录选取字体信息、官方样张 CSS 和有许可的随附字样。 */
export function buildPublicFontCatalog(catalog) {
  if (!Array.isArray(catalog)) throw new TypeError('公开字体目录必须是数组。');
  const fonts = new Map();
  for (const row of catalog) {
    if (typeof row?.id !== 'string' || !row.id || row.archived || fonts.has(row.id) || typeof row.name !== 'string' || !row.name) continue;
    const source = publicUrl(row.sourceUrl);
    if (!source) continue;
    const css = publicUrl(row.previewUrl);
    const preview = css?.origin === 'https://fonts.googleapis.com' && css.pathname === '/css2' && css.searchParams.has('family');
    const bundled = bundledFonts.get(row.id);
    const localPreview = bundled && source.href === bundled.source && row.license === 'SIL Open Font License 1.1' &&
      row.fontUrl === '/fonts/' + bundled.file && typeof row.localFamily === 'string' && row.localFamily.trim();
    const googleFont = row.source === 'Google Fonts' && (
      source.href.startsWith('https://fonts.google.com/specimen/') ||
      source.href.startsWith('https://github.com/google/fonts/tree/main/')
    );
    const knownNotice = row.id === 'nonflowers' && source.href === 'https://github.com/LingDong-/nonflowers' &&
      row.note === nonflowersNotice;
    fonts.set(row.id, {
      id: row.id,
      name: row.name,
      sourceUrl: source.href,
      source: typeof row.source === 'string' ? row.source : '',
      category: typeof row.category === 'string' ? row.category : '',
      chinese: row.chinese === true,
      license: typeof row.license === 'string' ? row.license : '',
      commercial: typeof row.commercial === 'string' ? row.commercial : '',
      ...(preview && typeof row.cssFamily === 'string' ? { previewUrl: css.href, cssFamily: row.cssFamily } : {}),
      ...(localPreview ? { fontUrl: row.fontUrl, localFamily: row.localFamily } : {}),
      ...(googleFont ? { designers: names(row.designers), scripts: names(row.scripts) } : {}),
      ...(knownNotice ? { note: nonflowersNotice } : {}),
    });
  }
  return [...fonts.values()];
}
