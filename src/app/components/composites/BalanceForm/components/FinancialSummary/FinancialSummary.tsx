'use client';

import type { SvgIconComponent } from '@mui/icons-material';
import { AccountBalanceWallet, Savings, TrendingDown, TrendingUp } from '@mui/icons-material';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

import { useDashboardData, type DashboardData, type SummaryMetric } from '../../hooks/useDashboardData/useDashboardData';
import { FINANCE_COLORS, formatMoney, formatPercent } from '../dashboard.utils';

const CARDS: {
  key: keyof DashboardData['summary'];
  label: string;
  color: string;
  icon: SvgIconComponent;
  /** Para gastos, aumento é ruim; para as demais métricas, aumento é bom. */
  increaseIsGood?: boolean;
}[] = [
    { key: 'income', label: 'Entradas', color: FINANCE_COLORS.income, icon: TrendingUp, increaseIsGood: true },
    { key: 'expense', label: 'Gastos', color: FINANCE_COLORS.expense, icon: TrendingDown, increaseIsGood: false },
    { key: 'saving', label: 'Poupança', color: FINANCE_COLORS.saving, icon: Savings, increaseIsGood: true },
    { key: 'remainder', label: 'Saldo restante', color: FINANCE_COLORS.remainder, icon: AccountBalanceWallet },
  ];

function VariationChip({ metric, increaseIsGood }: { metric: SummaryMetric; increaseIsGood: boolean }) {
  if (metric.variation === null) {
    return <Typography variant="caption" color="text.secondary">Sem período anterior</Typography>;
  }

  const isUp = metric.variation >= 0;
  const isGood = isUp === increaseIsGood;
  const sign = isUp ? '+' : '';

  return (
    <Chip
      size="small"
      variant="outlined"
      color={isGood ? 'success' : 'error'}
      label={`${sign}${formatPercent(metric.variation)}`}
    />
  );
}

export default function FinancialSummary() {
  const { summary } = useDashboardData();

  return (
    <>
      {CARDS.map(({ key, label, color, icon: Icon, increaseIsGood }) => {
        const metric = summary[key];

        return (
          <Grid key={key} size={{ xs: 6, md: 3 }}>
            <Card sx={{ position: 'relative' }}>
              <CardContent sx={{ p: { xs: 2, sm: 4 }, display: { xs: 'block', sm: 'flex' }, alignItems: 'center', gap: 3 }}>
                <Avatar sx={{ bgcolor: { xs: 'transparent', sm: color }, float: { xs: 'right', sm: 'left' } }}>
                  <Icon color='action' />
                </Avatar>
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">{label}</Typography>
                  </Box>
                  <Typography variant="body1" fontWeight={700} sx={{ wordBreak: 'break-word' }}>
                    R${formatMoney(metric.value)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                    Total R${formatMoney(metric.total)}
                  </Typography>
                </Box>
                {increaseIsGood !== undefined &&
                  <Box sx={{ position: { sx: 'inherit', sm: 'absolute' }, top: 8, right: 8 }}>
                    <VariationChip metric={metric} increaseIsGood={increaseIsGood} />
                  </Box>
                }
              </CardContent>
            </Card>
          </Grid>
        );
      })}
    </>
  );
}
