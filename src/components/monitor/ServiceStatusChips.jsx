import { Box, Button } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';

const ServiceStatusChips = ({ serviceStates }) => {
    const servicesToShow = ['Data Mining', 'Content Creation', 'Job Creation', 'Output Creation', 'Print'];

    // --- CONTROLLO DI SICUREZZA ---
    // Se l'oggetto serviceStates è nullo o vuoto, non renderizzare nulla per evitare errori.
    if (!serviceStates || Object.keys(serviceStates).length === 0) {
        return null;
    }

    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            {servicesToShow.map(serviceName => {
                const state = serviceStates[serviceName];
                const isOnline = state === 'online';
                
                return (
                    <Button
                        key={serviceName}
                        variant="contained"
                        color={isOnline ? 'secondary' : 'error'}
                        size="small"
                        startIcon={isOnline ? <CheckCircleIcon /> : <ErrorIcon />}
                        disabled
                        sx={{
                            '&.Mui-disabled': {
                                color: isOnline ? '#D8FFE3' : '#FFD6D3',
                                border: isOnline ? '1px solid rgba(48, 209, 88, 0.5)' : '1px solid rgba(255, 69, 58, 0.5)',
                                backgroundColor: isOnline ? 'rgba(48, 209, 88, 0.2)' : 'rgba(255, 69, 58, 0.2)',
                                backdropFilter: 'blur(8px)',
                            }
                        }}
                    >
                        {serviceName}
                    </Button>
                );
            })}
        </Box>
    );
};

export default ServiceStatusChips;