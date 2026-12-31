'use client';

import { Box, Card, CardContent, Grid, Typography } from '@mui/material';
import CategoryTotals from './components/CategoryTotals/CategoryTotals';
import ExpensesCategoryChart from './components/ExpensesCategoryChart/ExpensesCategoryChart';
import ExpensesDistributionByTitle from './components/ExpensesDistributionByTitle/ExpensesDistributionByTitle';
import FinancialDistribution from './components/FinancialDistribution/FinancialDistribution';
import FinancialHealth from './components/FinancialHealth/FinancialHealth';
import FinancialSummary from './components/FinancialSummary/FinancialSummary';
import IncomeExpenseChart from './components/IncomeExpenseChart/IncomeExpenseChart';

const BalanceForm = () => {
  return (
    <Box p={{ xs: 1, sm: 2 }}>
      <Typography variant="h5" fontWeight={700} mb={2}>Resumo Financeiro</Typography>
      <Grid container spacing={2}>
        <FinancialSummary />
        <Grid size={{ xs: 12, md: 7 }}>
          <Card>
            <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
              <FinancialDistribution />
            </CardContent>
          </Card>
          <Card sx={{ mt: 2 }}>
            <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
              <IncomeExpenseChart />
            </CardContent>
          </Card>
          <Card sx={{ mt: 2 }}>
            <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
              <FinancialHealth />
            </CardContent>
          </Card>
          <Card sx={{ mt: 2 }}>
            <CardContent sx={{ p: { xs: 2, sm: 4 }, height: 340, overflow: 'auto' }}>
              <ExpensesDistributionByTitle />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Card>
            <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
              <ExpensesCategoryChart />
            </CardContent>
          </Card>
          <Card sx={{ mt: 2 }}>
            <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
              <CategoryTotals />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BalanceForm;
