import { t } from './i18n.mjs';
import { icon } from './icons.mjs';

export const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export function favoriteButton(type, item, selected) {
  const label = t(selected ? '取消收藏 {name}' : '收藏 {name}', { name: item.name });
  return `<button type="button" class="card-action favorite-heart" data-heart-type="${type}" data-heart-id="${esc(item.id)}" data-heart-name="${esc(item.name)}" aria-label="${esc(label)}" aria-pressed="${Boolean(selected)}" title="${esc(label)}">${icon('heart')}</button>`;
}
