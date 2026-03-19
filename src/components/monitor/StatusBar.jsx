// src/components/monitor/StatusBar.jsx
import { Paper, Typography, Box, CircularProgress } from '@mui/material';
import AnimatedStatBlock from '../dashboard/AnimatedStatBlock'; 
import ServiceStatusChips from './ServiceStatusChips';

const StatusBar = ({ status }) => {
    if (!status) {
        return (
            <Paper sx={{ p: 3, mb: 3, textAlign: 'center' }}>
                <CircularProgress />
            </Paper>
        );
    }

    const { serverState, runningJobsCount, serviceStates, error } = status;
    const isLoading = serverState === 'loading';

    return (
        <Box sx={{ display: 'flex', gap: 3, mb: 3, flexWrap: 'wrap', alignItems: 'stretch' }}>

            <Paper sx={{ p: 3, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="overline" color="text.secondary">Stato Servizi</Typography>
                <Box sx={{ mt: 1, minHeight: '32px' }}>
                    {isLoading && Object.keys(serviceStates || {}).length === 0 ? (
                        <CircularProgress size={24} />
                    ) : (
                        <ServiceStatusChips serviceStates={serviceStates} />
                    )}
                </Box>
                {error && <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>{error}</Typography>}
            </Paper>

            <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AnimatedStatBlock title="Processi Attivi" value={runningJobsCount || 0} />
            </Paper>
            
        </Box>
    );
};

export default StatusBar;