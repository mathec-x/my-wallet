'use client';

import { Box, LinearProgress, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { useDashboardData } from '../../hooks/useDashboardData/useDashboardData';
import { CATEGORY_COLORS, formatMoney, formatPercent } from '../dashboard.utils';

export default function CategoryTotals() {
  const { categories } = useDashboardData();

  return (
    <>
      <Typography variant="subtitle1" fontWeight={600} mb={1}>Totais por categoria</Typography>
      {categories.length === 0 ? (
        <Typography variant="body2" color="text.secondary" textAlign="center" py={4}>
          Sem gastos para exibir
        </Typography>
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Categoria</TableCell>
              <TableCell align="right">Total</TableCell>
              <TableCell align="right">%</TableCell>
              <TableCell sx={{ width: '30%', display: { xs: 'none', sm: 'table-cell' } }}>Participação</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {categories.map((category, index) => {
              const color = CATEGORY_COLORS[index % CATEGORY_COLORS.length];

              return (
                <TableRow key={category.key}>
                  <TableCell sx={{ maxWidth: 160 }}>
                    <Typography variant="body2" noWrap>{category.label}</Typography>
                  </TableCell>
                  <TableCell align="right">{formatMoney(category.value)}</TableCell>
                  <TableCell align="right">{formatPercent(category.percentage)}</TableCell>
                  <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(Math.max(category.percentage, 0), 100)}
                        sx={{
                          flex: 1,
                          height: 6,
                          borderRadius: 3,
                          bgcolor: 'rgba(255,255,255,0.08)',
                          '& .MuiLinearProgress-bar': { bgcolor: color },
                        }}
                      />
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </>
  );
}
