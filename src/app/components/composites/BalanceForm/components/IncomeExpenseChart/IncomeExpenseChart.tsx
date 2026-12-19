'use client';

import { Typography } from '@mui/material';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useDashboardData } from '../../hooks/useDashboardData/useDashboardData';
import { FINANCE_COLORS, formatMoney } from '../dashboard.utils';

const SERIES = [
  { dataKey: 'income', name: 'Entradas', color: FINANCE_COLORS.income },
  { dataKey: 'expense', name: 'Gastos', color: FINANCE_COLORS.expense },
] as const;

export default function IncomeExpenseChart() {
  const { periodSeries: data } = useDashboardData();
  return (
    <>
      <Typography variant="subtitle1" fontWeight={600}>Entradas vs. gastos</Typography>
      <Typography variant="caption" color="text.secondary">Últimos períodos</Typography>
      <div style={{ width: '100%', height: 260, marginTop: 8 }}>
        {data.length === 0 ? (
          <Typography variant="body2" color="text.secondary" textAlign="center" pt={8}>
            Sem lançamentos para exibir
          </Typography>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                tickLine={false}
                axisLine={false}
                width={64}
                tickFormatter={(value: number) => formatMoney(value)}
              />
              <Tooltip
                formatter={(value) => formatMoney(Number(value))}
                contentStyle={{ backgroundColor: '#1e1e28', border: 'none', borderRadius: 8 }}
              />
              <Legend />
              {SERIES.map(serie => (
                <Bar key={serie.dataKey} dataKey={serie.dataKey} name={serie.name} fill={serie.color} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </>
  );
}
