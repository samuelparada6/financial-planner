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
  Stack,
} from '@mui/material';
import { Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { formatCurrency } from '../utils/formatCurrency';

// Displays and edits category budget limits with local draft state for Save/Cancel
export default function BudgetTable({
  budgetRows,
  budgetTotal,
  spentByCategory = {},
  overBudgetByCategory = {},
  onSaveBudget,
  onClearBudget,
}) {
  // Local edit mode and draft buffer so Cancel discards uncommitted changes
  const [isEditing, setIsEditing] = useState(false);
  const [draftRows, setDraftRows] = useState([]);

  // Render draft strings while editing, or committed numeric rows when read-only
  const rows = isEditing ? draftRows : budgetRows;

  // Snapshots committed budget rows into editable two-decimal strings
  function handleStartEdit() {
    setDraftRows(
      budgetRows.map((row) => ({
        ...row,
        limit: Number(row.limit) ? Number(row.limit).toFixed(2) : '0.00',
      }))
    );
    setIsEditing(true);
  }

  // Restricts draft input to valid non-negative currency decimals (up to 2 decimal places)
  function handleDraftChange(idx, value) {
    if (value !== '' && !/^\d*\.?\d{0,2}$/.test(value)) {
      return;
    }

    setDraftRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, limit: value } : row))
    );
  }

  // Clears zero placeholders on focus so typing replaces them cleanly
  function handleDraftFocus(idx) {
    setDraftRows((prev) =>
      prev.map((row, i) =>
        i === idx && (row.limit === '0' || row.limit === '0.00')
          ? { ...row, limit: '' }
          : row
      )
    );
  }

  // Normalizes the draft cell back to two decimals on blur
  function handleDraftBlur(idx) {
    setDraftRows((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const num = Number(row.limit);
        return {
          ...row,
          limit: row.limit !== '' && Number.isFinite(num) ? num.toFixed(2) : '0.00',
        };
      })
    );
  }

  // Commits draft limits via parent callback and exits edit mode
  function handleSave() {
    onSaveBudget(draftRows);
    setDraftRows([]);
    setIsEditing(false);
  }

  // Discards draft changes and reverts to the last committed budgetRows
  function handleCancel() {
    setDraftRows([]);
    setIsEditing(false);
  }

  return (
    <Stack spacing={1} alignItems="flex-start">
      <TableContainer component={Paper} sx={{ maxWidth: 560, margin: '32px auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell align="center" colSpan={3} sx={{ fontWeight: 'bold' }}>
                Budget
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Category</TableCell>
              <TableCell align="right">Spent</TableCell>
              <TableCell align="center">Limit</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, idx) => {
              // Show raw draft string while typing; format with commas in read-only mode
              const displayValue = isEditing ? row.limit : formatCurrency(row.limit);
              // Look up aggregated spending and over-budget status for this category
              const spent = spentByCategory[row.category] || 0;
              const isOverBudget = Boolean(overBudgetByCategory[row.category]);

              return (
                // Highlight the entire row when category spending exceeds its limit
                <TableRow
                  key={row.category}
                  sx={
                    isOverBudget
                      ? (theme) => ({ backgroundColor: alpha(theme.palette.error.main, 0.08) })
                      : undefined
                  }
                >
                  <TableCell sx={isOverBudget ? { color: 'error.main', fontWeight: 600 } : undefined}>
                    {row.category}
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={isOverBudget ? { color: 'error.main', fontWeight: 600 } : undefined}
                  >
                    ${formatCurrency(spent)}
                  </TableCell>
                  <TableCell align="right">
                    <OutlinedInput
                      value={displayValue}
                      readOnly={!isEditing}
                      error={isOverBudget}
                      startAdornment={<InputAdornment position="start">$</InputAdornment>}
                      inputProps={{
                        inputMode: 'decimal',
                        'aria-label': `${row.category} budget limit`,
                      }}
                      onChange={(e) => handleDraftChange(idx, e.target.value)}
                      onFocus={() => isEditing && handleDraftFocus(idx)}
                      onBlur={() => isEditing && handleDraftBlur(idx)}
                      size="small"
                      fullWidth
                    />
                  </TableCell>
                </TableRow>
              );
            })}
            {/* Format raw numeric budgetTotal only at render time */}
            <TableRow>
              <TableCell colSpan={2} />
              <TableCell align="right">Total: ${formatCurrency(budgetTotal)}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>

      {/* Toggle between Edit/Clear and Save/Cancel controls based on edit mode */}
      {!isEditing ? (
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<EditIcon />}
            onClick={handleStartEdit}
          >
            Edit
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<DeleteIcon />}
            onClick={onClearBudget}
          >
            Clear
          </Button>
        </Stack>
      ) : (
        <Stack direction="row" spacing={1}>
          <Button variant="contained" size="small" onClick={handleSave}>
            Save
          </Button>
          <Button variant="outlined" size="small" onClick={handleCancel}>
            Cancel
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
