// src/pages/DashboardPage.jsx
import { useMemo, useEffect, use } from 'react';
import { Box, Grid, CircularProgress, Alert, Typography, Paper, IconButton } from '@mui/material';
import { useEnhancedData } from '../hooks/useEnhancedData';
import AdvancedFilters from '../components/dashboard/AdvancedFilters';
import DataGridPanel from '../components/dashboard/DataGridPanel';
import AnimatedStatBlock from '../components/dashboard/AnimatedStatBlock';
import MultiSelectModal from '../components/dashboard/MultiSelectModal';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

const REFRESH_INTERVAL_MS = 30000;

const DashboardPage = () => {
    const { loading, error, filteredRows, analytics, filterOptions, filters, setters, refreshData } = useEnhancedData();

    useEffect(() => {
        const intervalId = setInterval(() => {
            console.log('Refreshing data...');
            refreshData();
        }, REFRESH_INTERVAL_MS);
        return () => { console.log('Data Refreshed'); clearInterval(intervalId); };
    }, [refreshData]);

    const columns = useMemo(() => {
        const createHeader = (title, filterType) => {
            const isActive = filters[filterType].length > 0;
            const options = filterType === 'selectedClients' ? filterOptions.clients : filterOptions.projects;
            const label = filterType === 'selectedClients' ? 'Clienti' : 'Progetti';
            const onChange = filterType === 'selectedClients' ? setters.setSelectedClients : setters.setSelectedProjects;
            return (
                <Box sx={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center' }}>
                    <Typography component="span" variant="subtitle2" sx={{ fontWeight: 'bold', paddingRight: '32px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title.toUpperCase()}</Typography>
                    <Box sx={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)' }}>
                        <MultiSelectModal
                            options={options} label={label} value={filters[filterType]} onChange={onChange}
                            renderTrigger={(handleOpen) => (
                                <Box onClick={handleOpen} sx={{ p: 0.5, borderRadius: '8px', cursor: 'pointer', backgroundColor: isActive ? 'rgba(10, 132, 255, 0.2)' : 'transparent', '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' } }}>
                                    <IconButton size="small" title={`Filtra ${label}`} sx={{ '&:hover': { backgroundColor: 'transparent' } }}>
                                        <KeyboardArrowDownIcon fontSize="small" color={isActive ? 'primary' : 'action'} />
                                    </IconButton>
                                </Box>
                            )}
                        />
                    </Box>
                </Box>
            );
        };
        return [
            { accessorKey: 'Data', header: 'DATA', size: 165, sortingFn: (rowA, rowB, columnId) => { const dateA = new Date(rowA.getValue(columnId)); const dateB = new Date(rowB.getValue(columnId)); return dateA.getTime() - dateB.getTime(); }, cell: info => { const date = info.getValue(); return date ? date.toLocaleString('it-IT', { day: '2-digit', month: 'long', year: 'numeric' }) : '–'; } },
            { accessorKey: 'Cliente', size: 200, header: () => createHeader('Cliente', 'selectedClients'), cell: info => <Typography variant="body2" sx={{ fontWeight: 500 }}>{info.getValue() || ''}</Typography> },
            { accessorKey: 'Progetto', size: 180, header: () => createHeader('Progetto', 'selectedProjects'), cell: info => info.getValue() },
            { accessorKey: 'Nome Spool', header: 'SPOOL', size: 250 },
            { accessorKey: 'Buste', header: 'BUSTE', size: 80, cell: info => info.getValue() },
            { accessorKey: 'Tipo', header: 'TIPO STAMPA', size: 120 },
        ];
    }, [filterOptions, filters, setters]);

    if (loading && !filteredRows.length) { return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}><CircularProgress /></Box>; }
    if (error) { return <Alert severity="error" variant="filled" sx={{ m: 3 }}>{error}</Alert>; }

    const dateFilterProps = { filters: { dateRange: filters.dateRange }, setters: { setDateRange: setters.setDateRange } };
    const exportProps = { data: filteredRows, fileName: `Report_Spedizioni_${new Date().toISOString().slice(0, 10)}` };

    return (
        <Box sx={{
            bgcolor: '#000000',
            height: '100vh',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            color: '#FFFFFF',
            fontFamily: "'-apple-system', 'BlinkMacSystemFont', 'San Francisco', 'Helvetica Neue', sans-serif"
        }}>
            {/* HEADER GLASSMORPHISM (Borderless) */}
            <Paper elevation={0} sx={{
                pt: { xs: 4, md: 5 }, pb: { xs: 2, md: 3 }, px: { xs: 3, md: 4 },
                backgroundColor: 'transparent', // Nessun bordo, puro nero sotto
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                flexShrink: 0,
                borderRadius: 0,
                zIndex: 10
            }}>
                <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-1px', color: '#FFFFFF', m: 0 }}>
                    Report
                </Typography>
            </Paper>

            <Box sx={{ flex: 1, overflowY: 'auto', p: { xs: 2, md: 3 }, px: { md: 4 } }}>
                <Grid container spacing={3} sx={{ mb: 3 }}>
                    <Grid item xs={12} md={3} lg={2}>
                        <Paper elevation={0} sx={{ p: 3, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#1C1C1E', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <AnimatedStatBlock title="Totale Buste Filtrate" value={analytics.totalBuste} />
                        </Paper>
                    </Grid>
                    <Grid item xs={12} md={9} lg={10}>
                        <Paper elevation={0} sx={{ p: 3, height: '100%', bgcolor: '#1C1C1E', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <AdvancedFilters dateFilterProps={dateFilterProps} exportProps={exportProps} />
                        </Paper>
                    </Grid>
                </Grid>
                <Paper elevation={0} sx={{ height: '70vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: '#1C1C1E', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <DataGridPanel data={filteredRows} columns={columns} />
                </Paper>
            </Box>
        </Box>
    );
};

export default DashboardPage;