// src/components/monitor/StatusIndicator.jsx
import { Box, Typography } from '@mui/material';

const StatusIndicator = ({ isOnline }) => {
    // Definiamo l'animazione del "pulso" direttamente qui
    const pulseKeyframes = `
        @keyframes pulse-animation {
            0% {
                box-shadow: 0 0 0 0 rgba(48, 209, 88, 0.7);
            }
            70% {
                box-shadow: 0 0 0 10px rgba(48, 209, 88, 0);
            }
            100% {
                box-shadow: 0 0 0 0 rgba(48, 209, 88, 0);
            }
        }
    `;

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Inseriamo lo stile dell'animazione nel DOM */}
            <style>{pulseKeyframes}</style>
            
            {/* Il punto colorato */}
            <Box
                sx={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: isOnline ? 'success.main' : 'error.main',
                    // Applichiamo l'animazione solo se il servizio è online
                    animation: isOnline ? 'pulse-animation 2s infinite' : 'none',
                }}
            />
            {/* Il testo "ONLINE" o "OFFLINE" */}
            <Typography 
                variant="caption" 
                sx={{ 
                    color: isOnline ? 'success.main' : 'error.main', 
                    fontWeight: 'bold',
                    lineHeight: 1 // Per un allineamento perfetto
                }}
            >
                {isOnline ? 'ONLINE' : 'OFFLINE'}
            </Typography>
        </Box>
    );
};

export default StatusIndicator;