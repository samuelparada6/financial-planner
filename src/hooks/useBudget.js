import { useState, useMemo, useEffect } from 'react';

// localStorage keys for persisting budget limits and expenses across refreshes
const BUDGET_STORAGE_KEY = 'financial-planner.budgetRows';
const EXPENSES_STORAGE_KEY = 'financial-planner.expenses';

// Initial category limits when no saved budget exists
const DEFAULT_BUDGET_ROWS = [
  { category: 'Groceries', limit: 0 },
  { category: 'Utilities', limit: 0 },
  { category: 'Rent', limit: 0 },
  { category: 'Transportation', limit: 0 },
  { category: 'Entertainment', limit: 0 },
];

// Factory for a new blank expense row with a unique timestamp id
const createBlankExpense = () => ({
  id: Date.now(),
  description: '',
  category: '',
  price: '',
});

// Safely reads and validates persisted arrays from localStorage
function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

// Centralizes budget/expense state, persistence, and derived totals
export default function useBudget() {
  const [budgetRows, setBudgetRows] = useState(() =>
    loadFromStorage(BUDGET_STORAGE_KEY, DEFAULT_BUDGET_ROWS)
  );
  const [expenses, setExpenses] = useState(() =>
    loadFromStorage(EXPENSES_STORAGE_KEY, [createBlankExpense()])
  );

  // Persist budget and expense changes automatically to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetRows));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [budgetRows]);

  // Persist budget and expense changes automatically to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [expenses]);

  // Single source of truth for category options across tables
  const categories = useMemo(
    () => budgetRows.map((row) => row.category),
    [budgetRows]
  );

  // Sum of all category limits as a raw number (formatted in UI components for display)
  const budgetTotal = useMemo(
    () =>
      budgetRows.reduce((acc, row) => {
        const num = Number(row.limit);
        return acc + (Number.isFinite(num) ? num : 0);
      }, 0),
    [budgetRows]
  );

  // Sum of all expense prices as a raw number; parses strings safely while typing
  const expenseTotal = useMemo(
    () =>
      expenses.reduce((acc, row) => {
        const num = parseFloat(row.price);
        return acc + (Number.isFinite(num) ? num : 0);
      }, 0),
    [expenses]
  );

  // Aggregates total spending per category in a single O(E) pass for budget comparisons and charts
  const spentByCategory = useMemo(
    () =>
      expenses.reduce((acc, row) => {
        // Skip uncategorized rows or incomplete/non-numeric prices
        if (!row.category) return acc;
        const num = parseFloat(row.price);
        if (!Number.isFinite(num)) return acc;
        acc[row.category] = (acc[row.category] || 0) + num;
        return acc;
      }, {}),
    [expenses]
  );

  // Flags each category whose total spending exceeds its configured budget limit
  const overBudgetByCategory = useMemo(
    () =>
      budgetRows.reduce((acc, row) => {
        const spent = spentByCategory[row.category] || 0;
        const limit = Number(row.limit);
        // Strictly greater so $0 spent against a $0 limit is not flagged as over budget
        acc[row.category] = spent > (Number.isFinite(limit) ? limit : 0);
        return acc;
      }, {}),
    [budgetRows, spentByCategory]
  );

  // Normalizes draft values to clean numbers before committing
  function saveBudget(nextRows) {
    setBudgetRows(
      nextRows.map((row) => {
        const cleaned =
          typeof row.limit === 'string' ? row.limit.replace(/,/g, '') : row.limit;
        const num = parseFloat(cleaned);
        return {
          ...row,
          limit: Number.isFinite(num) && num >= 0 ? num : 0,
        };
      })
    );
  }

  // Resets all category limits to 0 without removing categories
  function clearBudget() {
    setBudgetRows((prev) => prev.map((row) => ({ ...row, limit: 0 })));
  }

  // Resets the expenses list back to a single blank entry
  function clearExpenses() {
    setExpenses([createBlankExpense()]);
  }

  return {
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
  };
}
