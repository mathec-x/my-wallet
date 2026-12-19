'use client';

import { Box, LinearProgress, Typography } from '@mui/material';
import { useDashboardData } from '../../hooks/useDashboardData/useDashboardData';
import { formatPercent } from '../dashboard.utils';

export default function FinancialHealth() {
  const { health: indicators } = useDashboardData();

  return (
    <>
      <Typography variant="subtitle1" fontWeight={600}>Saúde financeira</Typography>
      <Typography variant="caption" color="text.secondary">Percentual sobre a entrada média</Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, my: 2 }}>
        {indicators.map(indicator => {
          const isOverReference = indicator.reference !== null && indicator.percentage > indicator.reference;
          const barValue = Math.min(Math.max(indicator.percentage, 0), 100);

          return (
            <Box key={indicator.key}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2">{indicator.label}</Typography>
                <Typography variant="body2" fontWeight={600} color={isOverReference ? 'error.main' : 'text.primary'}>
                  {formatPercent(indicator.percentage)}
                  {indicator.reference !== null && (
                    <Typography component="span" variant="caption" color="text.secondary">
                      {` / ${indicator.reference}%`}
                    </Typography>
                  )}
                </Typography>
              </Box>
              <Box sx={{ position: 'relative' }}>
                <LinearProgress
                  variant="determinate"
                  value={barValue}
                  color={isOverReference ? 'error' : 'success'}
                  sx={{ height: 8, borderRadius: 4, bgcolor: 'rgba(255,255,255,0.08)' }}
                />
                {indicator.reference !== null && (
                  <Box sx={{
                    position: 'absolute', top: -3, bottom: -3,
                    left: `${Math.min(indicator.reference, 100)}%`,
                    width: 2, bgcolor: 'text.secondary', borderRadius: 1,
                  }} />
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    </>
  );
}
