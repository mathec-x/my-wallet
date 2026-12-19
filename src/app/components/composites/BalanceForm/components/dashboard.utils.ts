import { NumberFormat } from '@/shared/utils/money-format';

export const FINANCE_COLORS = {
  income: '#22c55e',
  expense: '#a855f7',
  saving: '#3b82f6',
  remainder: '#06b6d4',
} as const;

export const CATEGORY_COLORS = [
  '#8b5cf6', '#3b82f6', '#22c55e', '#06b6d4', '#a855f7', '#84cc16', '#6366f1',
  '#14b8a6', '#f59e0b', '#ec4899', '#0ea5e9', '#eab308', '#f97316',
];

export const formatMoney = (value: number) => new NumberFormat(value).toMoney();

export const formatPercent = (value: number, digits = 1) => `${value.toFixed(digits)}%`;
