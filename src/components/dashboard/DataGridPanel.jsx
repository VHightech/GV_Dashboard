// src/components/dashboard/DataGridPanel.jsx
import {
  useReactTable, getCoreRowModel, getPaginationRowModel, getSortedRowModel, flexRender,
} from '@tanstack/react-table';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableFooter,
  Box, Typography, IconButton, Select, MenuItem
} from '@mui/material';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import KeyboardArrowLeft from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRight from '@mui/icons-material/KeyboardArrowRight';
import LastPageIcon from '@mui/icons-material/LastPage';
import { useState } from 'react';

const DataGridPanel = ({ data, columns }) => {
  // --- MODIFICA CHIAVE QUI: Imposta lo stato iniziale dello sorting ---
  // Diciamo a TanStack Table di iniziare ordinando per la colonna con ID 'Data' in modo ascendente (desc: false)
  const [sorting, setSorting] = useState([{ id: 'Data', desc: true }]);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: { pagination: { pageSize: 25 } }
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TableContainer sx={{ flexGrow: 1, overflow: 'auto' }}>
        <Table stickyHeader sx={{ tableLayout: 'fixed' }}>
          <TableHead>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <TableCell
                    key={header.id}
                    sx={{
                      userSelect: 'none',
                      width: header.getSize(),
                      cursor: header.column.getCanSort() ? 'pointer' : 'default',
                      bgcolor: '#1C1C1E',
                      color: 'rgba(235, 235, 245, 0.6)',
                      fontWeight: 600,
                      borderBottom: '1px solid rgba(255,255,255,0.05)',
                      py: 2
                    }}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableHead>
          <TableBody>
            {table.getRowModel().rows.map((row, index) => (
              <TableRow
                key={row.id}
                hover
                sx={{ '&:hover': { bgcolor: 'rgba(10, 132, 255, 0.1)' } }}
              >
                {row.getVisibleCells().map(cell => (
                  <TableCell key={cell.id} sx={{ width: cell.column.getSize(), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#FFFFFF', borderBottom: '1px solid rgba(255,255,255,0.05)', py: 1.5 }}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>

          <TableFooter>
            <TableRow>
              <TableCell colSpan={columns.length} sx={{ borderBottom: 'none' }}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', p: 1, gap: 1 }}>
                  <Typography variant="body2" sx={{ mr: 2, color: 'rgba(235, 235, 245, 0.6)' }}>Righe per pagina:</Typography>
                  <Select
                    value={table.getState().pagination.pageSize}
                    onChange={e => table.setPageSize(Number(e.target.value))}
                    size="small"
                    variant="standard"
                    disableUnderline
                    sx={{ borderRadius: '12px', color: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.05)', px: 1, '& .MuiSvgIcon-root': { color: '#FFFFFF' } }}
                  >
                    {[10, 25, 50, 100].map(pageSize => (<MenuItem key={pageSize} value={pageSize}>{pageSize}</MenuItem>))}
                  </Select>
                  <Typography variant="body2" sx={{ mx: 2, color: 'rgba(235, 235, 245, 0.6)' }}>
                    {table.getRowModel().rows.length > 0 ? `${table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}-` : ''}
                    {Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, table.getFilteredRowModel().rows.length)}{' '}
                    di {table.getFilteredRowModel().rows.length}
                  </Typography>
                  <IconButton sx={{ color: '#0A84FF' }} onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}><FirstPageIcon /></IconButton>
                  <IconButton sx={{ color: '#0A84FF' }} onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}><KeyboardArrowLeft /></IconButton>
                  <IconButton sx={{ color: '#0A84FF' }} onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}><KeyboardArrowRight /></IconButton>
                  <IconButton sx={{ color: '#0A84FF' }} onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}><LastPageIcon /></IconButton>
                </Box>
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default DataGridPanel;