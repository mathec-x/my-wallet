import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BalanceService } from './BalanceService';

const entries = [
  { type: 'INCOME', amount: 100, boardId: 1, category: null },
  { type: 'EXPENSE', amount: 30, boardId: 1, category: 'car' },
  { type: 'EXPENSE', amount: 20, boardId: 2, category: 'car' },
  { type: 'EXPENSE', amount: 5, boardId: 2, category: 'fun' },
  { type: 'INCOME', amount: 50, boardId: null, category: null },
];

const service = () => new BalanceService(structuredClone(entries), () => { });

describe('BalanceService.periodTotals', () => {
  it('orders periods chronologically with the board-less period first', () => {
    const periods = service().incomes().periodTotals('amount');

    assert.deepEqual(periods.map(p => p.key), ['null', '1']);
    assert.equal(periods[0].total.toFloat(), 50);
  });
});

describe('BalanceService.categoryTotals', () => {
  it('sorts categories from the largest total to the smallest with labels', () => {
    const categories = service().expenses().categoryTotals('amount');

    assert.deepEqual(categories.map(c => c.key), ['car', 'fun']);
    assert.equal(categories[0].total.toFloat(), 50);
    assert.equal(categories[0].label, 'Carro');
  });
});

describe('BalanceService.groupSum', () => {
  it('sums the prop per group and returns NumberFormat totals', () => {
    const groups = service().expenses().groupSum('amount', 'boardId');

    assert.deepEqual(groups.map(g => g.key), ['1', '2']);
    assert.equal(groups[0].total.toFloat(), 30);
    assert.equal(groups[1].total.toFloat(), 25);
  });

  it('keeps the first entry of each group as representative', () => {
    const groups = service().expenses().groupSum('amount', 'boardId');

    assert.equal(groups[1].entry.amount, 20);
  });

  it('groups by a nullable key using its string form', () => {
    const groups = service().incomes().groupSum('amount', 'boardId');

    assert.deepEqual(groups.map(g => g.key), ['1', 'null']);
  });

  it('respects previous filters and returns an empty list when nothing matches', () => {
    assert.deepEqual(service().savings().groupSum('amount', 'boardId'), []);
    assert.equal(service().expenses().categoryIn(['fun']).groupSum('amount', 'category')[0].total.toFloat(), 5);
  });
});
