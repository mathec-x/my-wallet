'use client';

import { Box, Typography } from '@mui/material';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useDashboardData } from '../../hooks/useDashboardData/useDashboardData';
import { CATEGORY_COLORS, formatMoney, formatPercent } from '../dashboard.utils';

export default function ExpensesCategoryChart() {
  const { categories, categoriesTotal } = useDashboardData();

  const chartData = categories.map((category, index) => ({
    ...category,
    fill: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
  }));

  return (
    <>
      <Typography variant="subtitle1" fontWeight={600}>Gastos por categoria</Typography>
      <Typography variant="caption" color="text.secondary">Participação no total de gastos</Typography>

      {chartData.length === 0 ? (
        <Typography variant="body2" color="text.secondary" textAlign="center" py={8}>
          Sem gastos para exibir
        </Typography>
      ) : (
        <>
          <Box sx={{ position: 'relative', width: '100%', height: 220, mt: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="label"
                  innerRadius="62%"
                  outerRadius="90%"
                  paddingAngle={2}
                  stroke="none"
                >
                  {chartData.map(entry => <Cell key={entry.key} fill={entry.fill} />)}
                </Pie>
                <Tooltip
                  formatter={(value) => formatMoney(Number(value))}
                  contentStyle={{ backgroundColor: '#1e1e28', border: 'none', borderRadius: 8 }}
                />
              </PieChart>
            </ResponsiveContainer>
            <Box sx={{
              position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', pointerEvents: 'none',
            }}>
              <Typography variant="caption" color="text.secondary">Total</Typography>
              <Typography variant="subtitle2" fontWeight={700}>{formatMoney(categoriesTotal)}</Typography>
            </Box>
          </Box>

          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
            {chartData.map(entry => (
              <Box component="li" key={entry.key} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: entry.fill, flexShrink: 0 }} />
                <Typography variant="body2" sx={{ flex: 1, minWidth: 0 }} noWrap>{entry.label}</Typography>
                <Typography variant="body2" color="text.secondary">{formatMoney(entry.value)}</Typography>
                <Typography variant="body2" fontWeight={600} sx={{ minWidth: 56, textAlign: 'right' }}>
                  {formatPercent(entry.percentage)}
                </Typography>
              </Box>
            ))}
          </Box>
        </>
      )}
    </>
  );
}
