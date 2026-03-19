import { Box, Typography, Grid, Button, Paper } from '@mui/material';
import { useOlStatus } from '../hooks/useOlStatus';
import WorkflowColumn from '../components/monitor/WorkflowColumn';
import HistoryPanel from '../components/monitor/HistoryPanel';
import ErrorLogPanel from '../components/monitor/ErrorLogPanel';
import { useMemo, useState } from 'react';

const workflowColumns = [
    { title: 'Data Mapping', color: 'primary' },
    { title: 'Content Creation', color: 'info' },
    { title: 'Job Creation', color: 'warning' },
    { title: 'Output Creation', color: 'secondary' },
];

const OlMonitorPage = () => {
    const { processesToDisplay = [], serviceStates, error, errors = [] } = useOlStatus(3000, 60000);

    const jobsByColumn = useMemo(() => {
        const columnsData = {
            'Data Mapping': [],
            'Content Creation': [],
            'Job Creation': [],
            'Output Creation': []
        };

        if (processesToDisplay && processesToDisplay.length > 0) {
            processesToDisplay.forEach(process => {
                const currentStage = process.currentStage;

                if (currentStage && columnsData[currentStage]) {
                    columnsData[currentStage].push(process);
                }
            });
        }

        return columnsData;
    }, [processesToDisplay]);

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
                backgroundColor: 'transparent',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                flexShrink: 0,
                borderRadius: 0,
                zIndex: 10
            }}>
                <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-1px', color: '#FFFFFF', m: 0 }}>
                    OL Connect Monitor
                </Typography>
            </Paper>

            <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
                <Grid container sx={{ width: '100%', height: '100%', m: 0 }}>

                    {/* LEFT SIDE: WORKFLOW COLUMNS (8/12) */}
                    <Grid size={{ xs: 12, md: 8 }} sx={{
                        height: '100%',
                        overflowY: 'auto',
                        p: { xs: 2, md: 3 },
                        px: { md: 4 },
                        '&::-webkit-scrollbar': { width: '8px' },
                        '&::-webkit-scrollbar-thumb': { bgcolor: '#27272a', borderRadius: '4px' }
                    }}>
                        {error && (
                            <Typography color="error.main" sx={{ mb: 2, p: 2, backgroundColor: 'rgba(211, 47, 47, 0.1)', borderRadius: 1 }}>
                                {error}
                            </Typography>
                        )}
                        <Grid container spacing={3} sx={{ pb: 3 }}>
                            {workflowColumns.map(col => (
                                <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={col.title}>
                                    <WorkflowColumn
                                        title={col.title}
                                        jobs={jobsByColumn[col.title] || []}
                                        isOnline={serviceStates[col.title] === 'online'}
                                    />
                                </Grid>
                            ))}
                        </Grid>
                    </Grid>

                    {/* RIGHT SIDE: HISTORY & ERRORS SIDEBAR (4/12) */}
                    <Grid size={{ xs: 12, md: 4 }} sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        bgcolor: '#000000',
                        borderLeft: { md: '1px solid rgba(255,255,255,0.08)' },
                    }}>
                        {/* Sticky Header for Sidebar */}
                        <Box sx={{ p: 2, borderBottom: '1px solid rgba(255,255,255,0.08)', bgcolor: '#000000', zIndex: 2 }}>
                            <Typography variant="subtitle1" sx={{ color: 'rgba(235, 235, 245, 0.6)', fontWeight: 600, letterSpacing: 1.2, fontSize: '0.75rem' }}>
                                LOG E STORICO
                            </Typography>
                        </Box>
                        {/* Scrollable Content */}
                        <Box sx={{
                            flex: 1,
                            overflowY: 'auto',
                            p: 2,
                            '&::-webkit-scrollbar': { width: '6px' },
                            '&::-webkit-scrollbar-thumb': { bgcolor: '#3f3f46', borderRadius: '3px' }
                        }}>
                            <ErrorLogPanel errors={errors} />
                            <HistoryPanel processes={processesToDisplay} />
                        </Box>
                    </Grid>

                </Grid>
            </Box>
        </Box>
    );
};

export default OlMonitorPage;