import { Box, LinearProgress, Typography } from '@mui/material';
import { useDashboardData } from '../../hooks/useDashboardData/useDashboardData';
import { formatMoney } from '../dashboard.utils';


export default function ExpensesDistributionByTitle() {
  const { expensesByMatches } = useDashboardData();
  const min = Math.min(...expensesByMatches.map(indicator => indicator.amount), 0);
  const max = Math.max(...expensesByMatches.map(indicator => indicator.amount), min);
  const references = [30, 70];
  return (
    <>
      <Typography variant="subtitle1" fontWeight={600}>Distribuição de despesas</Typography>
      <Typography variant="caption" color="text.secondary">Valores sobre o total de saídas</Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, my: 2 }}>
        {expensesByMatches.map(indicator => {
          const barValue = ((indicator.amount - min) / (max - min)) * 100;
          const isOverMaxReference = barValue > references[references.length - 1];
          const isUnderMinReference = barValue < references[0];

          return (
            <Box key={indicator.key}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2">{indicator.title}</Typography>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  color={isUnderMinReference ? 'warning.primary' : isOverMaxReference ? 'error.main' : 'warning.main'}>
                  R${formatMoney(indicator.amount)}
                </Typography>
              </Box>
              <Box sx={{ position: 'relative' }}>
                <LinearProgress
                  variant="determinate"
                  value={barValue}
                  color={isUnderMinReference ? 'success' : isOverMaxReference ? 'error' : 'warning'}
                  sx={{ height: 8, borderRadius: 4, bgcolor: 'rgba(255,255,255,0.08)' }}
                />
                {
                  references.map(reference => (
                    <Box key={reference} sx={{
                      position: 'absolute', top: -3, bottom: -3,
                      left: `${Math.min(reference, 100)}%`,
                      width: 2, bgcolor: 'text.secondary', borderRadius: 1,
                    }} />
                  ))
                }
                {/* {reference !== null && (
                  <Box sx={{
                    position: 'absolute', top: -3, bottom: -3,
                    left: `${Math.min(reference, 100)}%`,
                    width: 2, bgcolor: 'text.secondary', borderRadius: 1,
                  }} />
                )} */}
              </Box>
            </Box>
          );
        })}
      </Box>
    </>
  );
}