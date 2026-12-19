'use client';

import { Box, Typography } from '@mui/material';
import { useDashboardData, type DistributionPart } from '../../hooks/useDashboardData/useDashboardData';
import { FINANCE_COLORS, formatMoney, formatPercent } from '../dashboard.utils';

const COLORS: Record<DistributionPart['key'], string> = {
  expense: FINANCE_COLORS.expense,
  saving: FINANCE_COLORS.saving,
  remainder: FINANCE_COLORS.remainder,
};

export default function FinancialDistribution() {
  const { distribution: parts } = useDashboardData();
  const barParts = parts.map(part => ({ ...part, width: Math.max(part.percentage, 0) }));
  const totalWidth = barParts.reduce((acc, part) => acc + part.width, 0);

  return (
    <>
      <Typography variant="subtitle1" fontWeight={600}>Distribuição financeira</Typography>
      <Typography variant="caption" color="text.secondary">Como a entrada média é distribuída</Typography>

      <Box sx={{ display: 'flex', height: 16, borderRadius: 8, overflow: 'hidden', mt: 2, bgcolor: 'rgba(255,255,255,0.08)' }}>
        {barParts.map(part => (
          <Box
            key={part.key}
            sx={{
              width: totalWidth > 0 ? `${(part.width / totalWidth) * 100}%` : 0,
              bgcolor: COLORS[part.key],
              transition: 'width 0.3s ease',
            }}
          />
        ))}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2, mt: 2 }}>
        {parts.map(part => (
          <Box key={part.key} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ width: 10, height: 10, mt: 0.75, borderRadius: '50%', bgcolor: COLORS[part.key], flexShrink: 0 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Typography variant="body2" color="text.secondary">{part.label}</Typography>
              <Typography variant="body2" fontWeight={600}>R${formatMoney(part.value)}</Typography>
              <Typography variant="caption" color="text.secondary">{formatPercent(part.percentage)}</Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </>
  );
}
