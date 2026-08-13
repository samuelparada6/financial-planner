import { useState } from 'react';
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
  Button,
} from '@mui/material';
import { Check, Clear } from '@mui/icons-material';

// Displays the Expenses table with editable inputs
export default function ExpensesTable({ expenses, setExpenses, categories, handleExpenseChange, total }) {

    const [activeRow, setActiveRow] = useState(null);

    const handleChange = (idx, field, value) => {
        const newExpenses = [...expenses];
        newExpenses[idx][field] = field === "price" ? parseFloat(value) || "" : value;
        setExpenses(newExpenses);
        console.log('New Expenses:', newExpenses);
    };

    return (
        <>
            <TableContainer component={Paper} sx={{ maxWidth: 500, margin: '32px auto' }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell align="center" colSpan={3} sx={{ fontWeight: "bold" }}>Expenses</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>Description</TableCell>
                            <TableCell>Category</TableCell>
                            <TableCell>Price</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {expenses.map((row, idx) => (
                            <TableRow key={row.id}>
                                <TableCell>
                                    <OutlinedInput
                                        id="user-input"
                                        value={row.description}
                                        onChange={(e) => {
                                            setActiveRow(idx);
                                            handleChange(idx, "description", e.target.value);
                                        }}
                                    />
                                </TableCell>
                                <TableCell>
                                    <OutlinedInput
                                        id="user-input"
                                        value={row.category}
                                        onChange={(e) => {
                                            setActiveRow(idx);
                                            handleChange(idx, "category", e.target.value);
                                        }}
                                    />
                                </TableCell>
                                <TableCell align="right">
                                    <OutlinedInput
                                        id="user-input"
                                        startAdornment={<InputAdornment position="start">$</InputAdornment>}
                                        value={row.price}
                                        onChange={(e) => {
                                            setActiveRow(idx);
                                            handleChange(idx, "price", e.target.value);
                                        }}
                                        // onFocus={() => handleFocus(setExpenseRows, idx)}
                                        // onBlur={() => handleBlur(setExpenseRows,idx)}
                                    />
                                </TableCell>
                                {activeRow === idx && (
                                    <TableRow>
                                    <TableCell>
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            startIcon={<Check />}
                                            onClick={() => {
                                                setActiveRow(null);
                                                setExpenses(prev => [...prev, { id: Date.now(), description: '', category: '', price: '' }]);
                                                handleExpenseChange();
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            startIcon={<Clear />}
                                            onClick={() => {
                                                setActiveRow(null);
                                            }}
                                        />
                                    </TableCell>
                                    </TableRow>
                                )}
                        </TableRow>
                        ))}
                    <TableRow>
                        <TableCell colSpan={2} />
                        <TableCell align="right">Total: ${total}</TableCell>
                    </TableRow>
                    </TableBody>
                </Table>
            </TableContainer>
        </>
    )
}