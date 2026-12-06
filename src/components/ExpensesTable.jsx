import { Fragment, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  OutlinedInput,
  InputAdornment,
  IconButton,
  MenuItem,
  Select,
  Stack,
} from '@mui/material';
import { Check, Clear } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { formatCurrency } from '../utils/formatCurrency';

// Displays the Expenses table with editable inputs
export default function ExpensesTable({
    expenses,
    setExpenses,
    categories,
    overBudgetByCategory = {},
    total,
}) {
    // Tracks which row is currently showing the confirm/dismiss action bar
    const [activeRow, setActiveRow] = useState(null);

    // Immutably updates a field on a single expense row; restricts price to valid decimal currency input
    const handleChange = (idx, field, value) => {
        if (field === 'price' && value !== '' && !/^\d*\.?\d{0,2}$/.test(value)) {
            return;
        }

        setExpenses(prev =>
            prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
        );
    };

    // Clears zero placeholder values on focus so the user can type immediately
    const handlePriceFocus = (idx) => {
        setActiveRow(idx);
        setExpenses(prev =>
            prev.map((row, i) =>
                i === idx && (row.price === 0 || row.price === '0' || row.price === '0.00')
                    ? { ...row, price: '' }
                    : row
            )
        );
    };

    // Normalizes non-empty price inputs to two decimal places when the field loses focus
    const handlePriceBlur = (idx) => {
        setExpenses(prev =>
            prev.map((row, i) => {
                if (i !== idx || row.price === '') return row;
                const num = Number(row.price);
                return {
                    ...row,
                    price: Number.isFinite(num) ? num.toFixed(2) : '',
                };
            })
        );
    };

    // Closes the row action bar and appends a new blank row if confirming the last entry
    const handleConfirmRow = (idx) => {
        setActiveRow(null);
        if (idx === expenses.length - 1) {
            setExpenses(prev => [
                ...prev,
                { id: Date.now(), description: '', category: '', price: '' },
            ]);
        }
    };

    return (
        <TableContainer component={Paper} sx={{ maxWidth: 620, margin: '32px auto' }}>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell align="center" colSpan={3} sx={{ fontWeight: 'bold' }}>
                            Expenses
                        </TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell>Description</TableCell>
                        <TableCell>Category</TableCell>
                        <TableCell align="right">Price</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {/* Fragment groups each expense row with its sibling action row to avoid invalid nested <tr> elements */}
                    {expenses.map((row, idx) => {
                        // Highlight rows whose selected category has exceeded its budget limit
                        const isOverBudget = Boolean(row.category && overBudgetByCategory[row.category]);

                        return (
                        <Fragment key={row.id}>
                            <TableRow
                                sx={
                                    isOverBudget
                                        ? (theme) => ({ backgroundColor: alpha(theme.palette.error.main, 0.08) })
                                        : undefined
                                }
                            >
                                <TableCell>
                                    <OutlinedInput
                                        size="small"
                                        fullWidth
                                        placeholder="Item"
                                        inputProps={{ 'aria-label': 'Expense description' }}
                                        value={row.description}
                                        onChange={(e) => {
                                            setActiveRow(idx);
                                            handleChange(idx, 'description', e.target.value);
                                        }}
                                    />
                                </TableCell>
                                {/* Dropdown bound to budget categories to keep expense categorization consistent */}
                                <TableCell sx={{ minWidth: 160 }}>
                                    <Select
                                        size="small"
                                        fullWidth
                                        displayEmpty
                                        error={isOverBudget}
                                        inputProps={{ 'aria-label': 'Expense category' }}
                                        value={row.category}
                                        onChange={(e) => {
                                            setActiveRow(idx);
                                            handleChange(idx, 'category', e.target.value);
                                        }}
                                    >
                                        <MenuItem value="">
                                            <em>Select category</em>
                                        </MenuItem>
                                        {categories.map((category) => (
                                            <MenuItem key={category} value={category}>
                                                {category}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </TableCell>
                                <TableCell align="right" sx={{ minWidth: 130 }}>
                                    <OutlinedInput
                                        size="small"
                                        fullWidth
                                        placeholder="0.00"
                                        inputProps={{
                                            inputMode: 'decimal',
                                            'aria-label': 'Expense price',
                                        }}
                                        startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                        value={row.price}
                                        onFocus={() => handlePriceFocus(idx)}
                                        onBlur={() => handlePriceBlur(idx)}
                                        onChange={(e) => {
                                            setActiveRow(idx);
                                            handleChange(idx, 'price', e.target.value);
                                        }}
                                    />
                                </TableCell>
                            </TableRow>
                            {/* Sibling row displaying confirm/dismiss controls only for the currently active row */}
                            {activeRow === idx && (
                                <TableRow>
                                    <TableCell colSpan={3} align="right" sx={{ py: 0.5 }}>
                                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                                            <IconButton
                                                size="small"
                                                color="primary"
                                                aria-label="Confirm expense row"
                                                onClick={() => handleConfirmRow(idx)}
                                            >
                                                <Check fontSize="small" />
                                            </IconButton>
                                            <IconButton
                                                size="small"
                                                color="error"
                                                aria-label="Dismiss row actions"
                                                onClick={() => setActiveRow(null)}
                                            >
                                                <Clear fontSize="small" />
                                            </IconButton>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            )}
                        </Fragment>
                        );
                    })}
                    {/* Format raw numeric total only at render time */}
                    <TableRow>
                        <TableCell colSpan={2} />
                        <TableCell align="right">Total: ${formatCurrency(total)}</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </TableContainer>
    );
}