import { catalogLabel, localizedSearchFields } from './catalog-i18n.mjs';

// Search each language against the same UI vocabulary. Keep proper names and
// arbitrary source text searchable through their original spelling.
const italianRules = [
  [/\b(?:a\s+schermo\s+intero|tutto\s+schermo|schermo\s+intero|schermo\s+pieno)\b/gu, 'fullscreen'],
  [/\b(?:confronto\s+(?:(?:di|tra|delle|delle\s+due)\s+)?(?:immagin[ei]|foto)|prima\s+e\s+dopo)\b/gu, 'image comparison'],
  [/\b(?:interruttor[ei]\s+(?:a|con)\s+cord(?:a|ino)|cordino\s+da\s+tirare|tira\s+(?:la\s+)?corda)\b/gu, 'pull cord'],
  [/\b(?:modalita|tema)\s+(?:scur[ao]|notturn[ao])\b/gu, 'dark mode'],
  [/\b(?:cambio|cambia|cambiare|commutazione|selettore)\s+(?:(?:di|del|il)\s+)?tema\b/gu, 'theme toggle'],
  [/\b(?:testo\s+diviso|dividi\s+(?:il\s+)?testo|lettera\s+per\s+lettera)\b/gu, 'split text'],
  [/\b(?:effett[oi]\s+sonor[oi]|effett[oi]\s+audio)\b/gu, 'sound effects'],
  [/\b(?:senza\s+grazie|senza\s+serif)\b/gu, 'sans serif'],
  [/\b(?:con\s+grazie|con\s+serif)\b/gu, 'serif'],
  [/\b(?:a\s+larghezza\s+fissa|spaziatura\s+fissa|monospaziat[io])\b/gu, 'monospace'],
  [/\b(?:pagina\s+di\s+destinazione|pagin[ae]\s+inizial[ei])\b/gu, 'landing page'],
  [/\b(?:pagin[ae]\s+dei\s+prezzi|pagin[ae]\s+prezzi)\b/gu, 'pricing page'],
  [/\b(?:menu\s+lateral[ei]|barr[ae]\s+lateral[ei])\b/gu, 'sidebar'],
  [/\b(?:al\s+passaggio\s+del\s+mouse|passaggio\s+del\s+mouse)\b/gu, 'hover'],
  [/\b(?:finestr[ae]\s+modal[ei]|finestrella|finestrelle)\b/gu, 'modal'],
  [/\b(?:carosell[oi]|presentazion[ei]\s+di\s+diapositive)\b/gu, 'carousel'],
  [/\b(?:immagin[ei]|fotografi[ae]|foto)\b/gu, 'image'],
  [/\bgalleri[ae]\b/gu, 'gallery'],
  [/\banimazion[ei]\b/gu, 'animation'],
  [/\b(?:transizion[ei]|dissolvenz[ae])\b/gu, 'transition'],
  [/\b(?:pulsant[ei]|botton[ei])\b/gu, 'button'],
  [/\bsched[ae]\b/gu, 'card'],
  [/\b(?:interruttor[ei]|commutator[ei])\b/gu, 'switch'],
  [/\btest[oi]\b/gu, 'text'],
  [/\b(?:copia|copiare)\b/gu, 'copy'],
  [/\btitol[oi]\b/gu, 'title'],
  [/\bsfumatur[ae]\b/gu, 'gradient'],
  [/\bsfocatur[ae]\b/gu, 'blur'],
  [/\bsfond[oi]\b/gu, 'background'],
  [/\b(?:scorrimento|scorri)\b/gu, 'scroll'],
  [/\b(?:caricamento|caricatore)\b/gu, 'loading'],
  [/\bnavigazion[ei]\b/gu, 'navigation'],
  [/\bmodul[oi]\b/gu, 'form'],
  [/\b(?:trascinamento|trascinare|trascinabil[ei])\b/gu, 'drag'],
  [/\b(?:tastier[ae]|tasti)\b/gu, 'keyboard'],
  [/\bcursor[ei]\b/gu, 'cursor'],
  [/\b(?:confront[oi]|comparazion[ei])\b/gu, 'comparison'],
  [/\bcircolar[ei]\b/gu, 'circular'],
  [/\belastic[aoei]\b/gu, 'spring'],
  [/\bvetro\b/gu, 'glass'],
  [/\b(?:errore|errori)\b/gu, 'error'],
  [/\b(?:vibrazion[ei]|tremolio)\b/gu, 'shake'],
  [/\b(?:caratter[ei]|tipografi[ae])\b/gu, 'font'],
  [/\bpagin[ae]\b/gu, 'page'],
  [/\bsit[oi]\b/gu, 'site'],
];

export const italianSearchStopWords = [
  'al', 'alla', 'alle', 'dai', 'dal', 'dall', 'dalla', 'dei', 'del', 'dell', 'della', 'delle', 'di', 'e',
  'gli', 'il', 'la', 'le', 'lo', 'nel', 'nell', 'nella', 'o', 'per', 'su', 'sul', 'sulla', 'tra', 'un',
  'una', 'uno', 'cerca', 'cerco', 'componente', 'componenti', 'mostra', 'trova', 'vorrei',
];

export function foldSearchText(value) {
  return typeof value === 'string' ? value.normalize('NFKC').toLowerCase()
    .normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu, '$1').normalize('NFC').trim() : '';
}

export function normalizeItalianTerms(value) {
  let result = foldSearchText(value);
  for (const [pattern, term] of italianRules) result = result.replace(pattern, ` ${term} `);
  return result;
}

export function categoryMatches(value, requested) {
  if (!requested || value === requested) return true;
  const search = foldSearchText(requested);
  return !search || [value, catalogLabel(value, 'en'), catalogLabel(value, 'it')]
    .some(label => foldSearchText(label) === search);
}

export function searchableCategoryLabels(value) {
  return [...new Set([value, catalogLabel(value, 'en'), catalogLabel(value, 'it')])];
}

export function localizedSearchText(record, ...fields) {
  return [...fields, ...localizedSearchFields(record)].filter(value => typeof value === 'string').join(' ');
}
