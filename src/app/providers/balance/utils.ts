import { categoriesList, type CategoryValue } from '@/shared/schemas/categoriesList';

export const NO_BOARD_KEY = 'null';

/** Boards sem id ficam antes dos demais, pois não há ordem cronológica. */
export const comparePeriods = (a: string, b: string) => {
  if (a === b) return 0;
  if (a === NO_BOARD_KEY) return -1;
  if (b === NO_BOARD_KEY) return 1;
  return Number(a) - Number(b);
};

export const categoryLabel = (key: string) => {
  if (!key || key === NO_BOARD_KEY) return categoriesList.default.label;
  return categoriesList[key as CategoryValue]?.label ?? key;
};

export const normalizeTitle = (value: string): string => {
  let title = value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .split(/\s+/g)
    .slice(0, 1)
    .join('');
  // .replace(/\s+/g, '');

  if (title.endsWith('ões')) {
    title = title.slice(0, -3) + 'ao';
  } else if (title.endsWith('ães')) {
    title = title.slice(0, -3) + 'ao';
  } else if (title.endsWith('ar')) {
    title = title.slice(0, -2) + 'a';
  } else if (title.endsWith('ais')) {
    title = title.slice(0, -3) + 'al';
  } else if (title.endsWith('res')) {
    title = title.slice(0, -2);
  } else if (title.endsWith('er')) {
    title = title.slice(0, -2) + 'imento';
  } else if (title.endsWith('s') && title.length > 4) {
    title = title.slice(0, -1);
  }

  return title;
};
