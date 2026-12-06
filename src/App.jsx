import { Toolbar, Button, Stack } from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';
import './App.css';
import AppBarHeader from './components/AppBarHeader';
import BudgetTable from './components/BudgetTable';
import ExpensesTable from './components/ExpensesTable';
import useBudget from './hooks/useBudget';

// Root layout shell connecting shared budget/expense state to the UI tables
export default function App() {
  document.title = 'Budget Tracker';

  // Pull state, derived totals, and actions from the centralized budget hook
  const {
    budgetRows,
    budgetTotal,
    categories,
    spentByCategory,
    overBudgetByCategory,
    saveBudget,
    clearBudget,
    expenses,
    setExpenses,
    expenseTotal,
    clearExpenses,
  } = useBudget();

  return (
    <>
      <AppBarHeader />
      {/* Spacer toolbar offsets the fixed AppBarHeader height */}
      <Toolbar />
      <Stack
        direction="row"
        spacing={2}
        justifyContent="center"
        sx={{ m: 1 }}
        alignItems="flex-start"
      >
        {/* Pass shared category spend & over-budget flags to both tables */}
        <BudgetTable
          budgetRows={budgetRows}
          budgetTotal={budgetTotal}
          spentByCategory={spentByCategory}
          overBudgetByCategory={overBudgetByCategory}
          onSaveBudget={saveBudget}
          onClearBudget={clearBudget}
        />
        {/* Expenses table paired with its reset button */}
        <Stack spacing={1} alignItems="flex-end">
          <ExpensesTable
            expenses={expenses}
            setExpenses={setExpenses}
            categories={categories}
            overBudgetByCategory={overBudgetByCategory}
            total={expenseTotal}
          />
          <Button
            variant="outlined"
            size="small"
            startIcon={<DeleteIcon />}
            onClick={clearExpenses}
          >
            Clear
          </Button>
        </Stack>
      </Stack>
    </>
  );
}
