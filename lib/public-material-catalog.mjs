import { resourceDirectory, styleReferenceGroup } from '../public/component-categories.mjs';
import { publicBrowserRecord } from '../public/component-public-record.mjs';
import { referencesByStyle } from '../public/visual-reference-view.mjs';

function sortedIds(rows, directory) {
  const ids = rows.map(row => row.id);
  if (ids.some(id => typeof id !== 'string' || !id) || new Set(ids).size !== ids.length) {
    throw new Error('公开素材目录包含空白或重复 ID：' + directory);
  }
  return ids.sort();
}

/** 根据已发布的目录生成七个入口的素材 ID 清单，供同步和核对。 */
export function buildPublicMaterialInventory(browse, components) {
  const records = components.map(entry => publicBrowserRecord(entry));
  const references = records.filter(styleReferenceGroup);
  const linkedStyles = referencesByStyle(browse.styles, references);
  // 摄影参考若已有对应风格，保留风格 ID。动画参考仍同时出现在动效目录。
  const styles = [...browse.styles, ...references.filter(record => !linkedStyles.has(record.id))];
  const grouped = Object.groupBy(records, resourceDirectory);
  return {
    websites: sortedIds(browse.websites, 'websites'),
    components: sortedIds(grouped.components || [], 'components'),
    motions: sortedIds(grouped.motions || [], 'motions'),
    audio: sortedIds(grouped.audio || [], 'audio'),
    pages: sortedIds(browse.pages, 'pages'),
    fonts: sortedIds(browse.fonts, 'fonts'),
    styles: sortedIds(styles, 'styles'),
  };
}
