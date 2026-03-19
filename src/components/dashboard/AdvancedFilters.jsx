// src/components/dashboard/AdvancedFilters.jsx
import { Grid, Button, Box, Typography } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import * as XLSX from 'xlsx';
import GridOnIcon from '@mui/icons-material/GridOn';

// Funzione helper completa per creare ed esportare il file Excel
const exportToExcel = (data, fileName) => {
    // 1. Definisci le intestazioni che vuoi nel file Excel
    const headers = ['Data', 'Cliente', 'Progetto', 'Nome Spool', 'N° Buste', 'Tipo di Stampa'];
    
    // 2. Mappa i tuoi dati nell'ordine corretto delle intestazioni
    const dataRows = data.map(row => [
        row.Data ? new Date(row.Data).toLocaleString('it-IT', { dateStyle: 'full'}) : '',
        row.Cliente,
        row.Progetto,
        row['Nome Spool'],
        row.Buste,
        row.Tipo,
    ]);

    // 3. Combina intestazioni e righe di dati
    const aoa = [headers, ...dataRows];

    // 4. Crea il foglio di lavoro da un array di array
    const worksheet = XLSX.utils.aoa_to_sheet(aoa);

    // 5. Calcola la larghezza ottimale per ogni colonna
    const columnWidths = [];
    if (aoa.length > 0) {
        // Itera su ogni colonna (basandosi sul numero di header)
        aoa[0].forEach((_, colIndex) => {
            // Trova la lunghezza massima del testo in quella colonna
            const maxLength = aoa.reduce((max, row) => {
                const cellContent = row[colIndex];
                const cellLength = cellContent ? String(cellContent).length : 0;
                return Math.max(max, cellLength);
            }, 0);
            // Imposta la larghezza con un piccolo margine
            columnWidths.push({ wch: maxLength + 2 });
        });
        worksheet["!cols"] = columnWidths;
    }
    
    // 6. Crea il file Excel e avvia il download
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
    XLSX.writeFile(workbook, `${fileName}.xlsx`);
};

const AdvancedFilters = ({ dateFilterProps, exportProps }) => {
    const [rawStartDate, rawEndDate] = dateFilterProps.filters.dateRange;
    const { setDateRange } = dateFilterProps.setters;
    const startDate = rawStartDate ? new Date(rawStartDate) : null;
    const endDate = rawEndDate ? new Date(rawEndDate) : null;

    return (
        <Grid container spacing={2} alignItems="flex-end">
            
            <Grid item xs={12} md={8}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, pl: 1 }}>
                            Periodo dal
                        </Typography>
                        <DatePicker 
                            value={startDate}
                            onChange={(newValue) => setDateRange([newValue, endDate])}
                            format="dd/MM/yyyy"
                            disableFuture
                            slotProps={{ textField: { placeholder: '', size: 'small' } }}

                        />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, pl: 1 }}>
                            Periodo al
                        </Typography>
                        <DatePicker 
                            value={endDate} 
                            onChange={(newValue) => setDateRange([startDate, newValue])}
                            minDate={startDate}
                            format="dd/MM/yyyy"
                            disableFuture                            
                            slotProps={{ textField: { placeholder: '', size: 'small' } }}
                        />
                    </Box>
                </Box>
            </Grid>
            
            <Grid item xs={12} md={4}>
                 <Button 
                    variant="contained" 
                    color="secondary"
                    onClick={() => exportToExcel(exportProps.data, exportProps.fileName)}
                    disabled={!exportProps.data || exportProps.data.length === 0}
                    fullWidth 
                    startIcon={<GridOnIcon />}
                    sx={{ height: '44px' }}
                >
                    Esporta
                </Button>
            </Grid>
        </Grid>
    );
};

export default AdvancedFilters;