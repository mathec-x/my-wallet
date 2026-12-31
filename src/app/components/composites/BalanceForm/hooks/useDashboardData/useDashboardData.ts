import { useBalanceFactory } from '@/app/providers/balance/BalanceProvider';
import type { CategoryValue } from '@/shared/schemas/categoriesList';
import { NumberFormat, ZERO } from '@/shared/utils/money-format';
import { useMemo } from 'react';

const HEALTH_INDICATORS: { key: string; label: string; categories: CategoryValue[]; reference: number | null }[] = [
  { key: 'house', label: 'Moradia', categories: ['house'], reference: 30 },
  { key: 'market', label: 'Alimentação', categories: ['market'], reference: 30 },
  { key: 'health-fun', label: 'Saúde & Lazer', categories: ['health', 'fun'], reference: 15 },
  { key: 'transport', label: 'Transporte & Carro', categories: ['car', 'transport'], reference: 15 },
  { key: 'tax', label: 'Impostos', categories: ['tax'], reference: 10 },
];

export interface SummaryMetric {
  value: number;
  /** Variação percentual do período mais recente sobre o anterior. `null` sem dados suficientes. */
  variation: number | null;
  /** Participação sobre a entrada média. */
  share: number;
  total: number; // soma de todos os boards
}

export interface CategoryTotal {
  key: string;
  label: string;
  value: number;
  percentage: number;
}

export interface HealthIndicator {
  key: string;
  label: string;
  percentage: number;
  reference: number | null;
}

export interface DistributionPart {
  key: 'expense' | 'saving' | 'remainder';
  label: string;
  value: number;
  percentage: number;
}

export type DashboardData = ReturnType<typeof useDashboardData>;

const periodMap = (groups: { key: string; total: NumberFormat }[]) => new Map(groups.map(g => [g.key, g.total]));
const valueAt = (byPeriod: Map<string, NumberFormat>, key: string) => byPeriod.get(key) ?? ZERO;

export function useDashboardData() {
  const balance = useBalanceFactory();

  return useMemo(() => {
    const boards = balance.boards();

    const incomes = balance.incomes();
    const expenses = balance.expenses();
    const savings = balance.savings();
    const expensesByMatches = expenses.matching({
      skipCategories: ['credit_card'],
      minMatches: Math.floor(boards.size / 2),
      sortBy: 'amount'
    });

    const incomeMean = incomes.groupAndMean('amount', 'boardId');
    const expenseMean = expenses.groupAndMean('amount', 'boardId');
    const savingMean = savings.groupAndMean('amount', 'boardId');
    const remainderMean = incomeMean.minus(expenseMean, savingMean);

    const periods = balance.periodTotals('amount');
    const periodKeys = periods.map(period => period.key);

    const incomeByPeriod = periodMap(incomes.periodTotals('amount'));
    const expenseByPeriod = periodMap(expenses.periodTotals('amount'));
    const savingByPeriod = periodMap(savings.periodTotals('amount'));

    const remainderByPeriod = new Map(periodKeys.map(key => [
      key, valueAt(incomeByPeriod, key).minus(valueAt(expenseByPeriod, key), valueAt(savingByPeriod, key))
    ]));

    const variation = (byPeriod: Map<string, NumberFormat>) => {
      const series = periodKeys.map(key => valueAt(byPeriod, key));
      return NumberFormat.averageVariation(series)?.toFloat() ?? null;
    };

    const metric = (value: NumberFormat, byPeriod: Map<string, NumberFormat>, total: NumberFormat): SummaryMetric => ({
      value: value.toFloat() ?? 0,
      total: total.toFloat() ?? 0,
      variation: variation(byPeriod),
      share: value.percentOf(incomeMean).toFloat() ?? 0,
    });

    const expenseTotal = balance.expenses().sum('amount');
    const categories: CategoryTotal[] = balance
      .expenses()
      .categoryTotals('amount')
      .map(category => ({
        key: category.key,
        label: category.label,
        value: category.total.toFloat() ?? 0,
        percentage: category.total.percentOf(expenseTotal).toFloat() ?? 0,
      }));


    const distributionParts: { key: DistributionPart['key']; label: string; value: NumberFormat }[] = [
      { key: 'expense', label: 'Gastos', value: expenseMean },
      { key: 'saving', label: 'Poupança', value: savingMean },
      { key: 'remainder', label: 'Saldo', value: remainderMean },
    ];

    return {
      summary: {
        income: metric(incomeMean, incomeByPeriod, incomes.sum('amount')),
        expense: metric(expenseMean, expenseByPeriod, expenses.sum('amount')),
        saving: metric(savingMean, savingByPeriod, savings.sum('amount')),
        remainder: metric(remainderMean, remainderByPeriod, remainderMean),
      },
      periodSeries: periods.map(period => ({
        label: period.label,
        income: valueAt(incomeByPeriod, period.key).toFloat() ?? 0,
        expense: valueAt(expenseByPeriod, period.key).toFloat() ?? 0,
      })),
      categories,
      categoriesTotal: expenseTotal.toFloat() ?? 0,
      health: HEALTH_INDICATORS.map(indicator => ({
        key: indicator.key,
        label: indicator.label,
        reference: indicator.reference,
        percentage: balance.expenses().categoryIn(indicator.categories).groupAndMean('amount', 'boardId').percentOf(incomeMean).toFloat() ?? 0,
      })),
      distribution: distributionParts.map(part => ({
        key: part.key,
        label: part.label,
        value: part.value.toFloat() ?? 0,
        percentage: part.value.percentOf(incomeMean).toFloat() ?? 0,
      })),
      expensesByMatches
    };
  }, [balance]);
}
