import { type CategoryValue } from '@/shared/schemas/categoriesList';
import { NumberFormat } from '@/shared/utils/money-format';
import { categoryLabel, comparePeriods, normalizeTitle } from './utils';

export class BalanceService<T> {
  constructor(
    private readonly entries: T[],
    private readonly setEntries: (entries: T[]) => void
  ) {
  }

  size() {
    return this.entries.length;
  }

  boards() {
    const map = new Map<string, { name: string, id: number, uuid: string }>();
    for (const entry of this.entries as { board: { name: string, id: number, uuid: string } }[]) {
      if (!entry.board?.name || map.has(entry.board.name)) continue;

      map.set(entry.board.name, entry.board);
    }
    return map;
  }

  groupAndMean(prop: keyof T, groupBy: keyof T) {
    if (this.entries.length === 0) return new NumberFormat(0);

    const grouped = this.entries.reduce((acc, entry) => {
      const key = String(entry[groupBy]);
      acc[key] ??= [];
      acc[key].push(entry);

      return acc;
    }, {} as Record<string, T[]>);
    const sums = Object.values(grouped).map(group => group.reduce((acc, entry) => acc + (Number(entry[prop]) || 0), 0));
    const boardsLen = Object.values(grouped).length;
    const value = sums.reduce((acc, sum) => acc + sum, 0) / boardsLen;
    return new NumberFormat(value);
  }

  sort(prop: keyof T) {
    return this.entries
      .sort((a, b) =>
        typeof a[prop] === 'string' && typeof b[prop] === 'string'
          ? (a[prop] as unknown as string).localeCompare(b[prop] as unknown as string)
          : typeof a[prop] === 'number' && typeof b[prop] === 'number'
            ? a[prop] - b[prop]
            : 0
      );
  }

  search(callback: (e: T) => boolean) {
    return new BalanceService(this.entries.filter(callback), this.setEntries);
  }

  expenses() {
    return this.search((e) => (e as { type: string }).type === 'EXPENSE');
  }

  incomes() {
    return this.search((e) => (e as { type: string }).type === 'INCOME');
  }

  savings() {
    return this.search((e) => (e as { type: string }).type === 'SAVING');
  }

  categoryIn(category: CategoryValue[]) {
    return this.search((e) => category.includes((e as { category: CategoryValue }).category));
  }

  categoryNotIn(category: CategoryValue[]) {
    return this.search((e) => !category.includes((e as { category: CategoryValue }).category));
  }

  multiply(Callback: keyof T | ((callable: T) => number), value = 0) {
    let t: number = 0;
    for (let i = this.entries.length - 1; i >= 0; --i) {
      const num: number = (typeof Callback !== 'function') ? Number(this.entries[i][Callback]) || 0 : Callback(this.entries[i]);
      t = t + num;
    }
    return new NumberFormat(t * value);
  };

  sum(prop: keyof T) {
    const reduce = this.entries.reduce((acc, entry) => acc + (Number(entry[prop]) || 0), 0);
    return new NumberFormat(reduce);
  }

  /** Soma `prop` por grupo de `groupBy`. `entry` é a primeira entrada do grupo. */
  groupSum(prop: keyof T, groupBy: keyof T) {
    const groups = new Map<string, { entry: T; sum: number }>();
    for (const entry of this.entries) {
      const key = String(entry[groupBy]);
      const group = groups.get(key) ?? { entry, sum: 0 };
      group.sum += Number(entry[prop]) || 0;
      groups.set(key, group);
    }
    return [...groups].map(([key, { entry, sum }]) => ({ key, entry, total: new NumberFormat(sum) }));
  }

  /** Total de `prop` por período (board), em ordem cronológica. */
  periodTotals(prop: keyof T) {
    return this.groupSum(prop, 'boardId' as keyof T)
      .map(group => ({
        key: group.key,
        label: (group.entry as { board?: { name?: string } | null }).board?.name || 'Sem quadro',
        total: group.total,
      }))
      .sort((a, b) => comparePeriods(a.key, b.key));
  }

  /** 
   * Total de `prop` por categoria, do maior para o menor.
   * prop é a propriedade que identifica a categoria e será somada para cada grupo de categoria.
   */
  categoryTotals(prop: keyof T) {
    return this.groupSum(prop, 'category' as keyof T)
      .map(group => ({ key: group.key, label: categoryLabel(group.key), total: group.total }))
      .sort((a, b) => (b.total.toFloat() ?? 0) - (a.total.toFloat() ?? 0));
  }

  matching({ skipCategories = [], minMatches = 1, sortBy = 'matches' }: {
    skipCategories?: CategoryValue[]; minMatches?: number; sortBy?: 'amount' | 'matches'
  } = {}) {
    const map = new Map<string, { title: string; amount: number; key: string; matches: number }>();

    for (const entry of this.entries) {
      const { title, amount, category } = entry as {
        title: string;
        amount: number;
        category: CategoryValue;
      };

      if (skipCategories.includes(category)) {
        continue;
      }

      const key = normalizeTitle(title) + '_' + category;

      const current = map.get(key);

      map.set(key, {
        title: current?.title ?? title.trim(),
        amount: (current?.amount ?? 0) + (Number(amount) || 0),
        key,
        matches: (current?.matches || 0) + 1,
      });
    }

    return [...map.values()].filter(entry => entry.matches >= minMatches).sort((a, b) => b[sortBy] - a[sortBy]);
  }
}
