import { Box, Typography, Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const ErrorLogPanel = ({ errors }) => {
    if (errors.length === 0) return null;

    return (
        <Box sx={{ mt: 3, bgcolor: '#1C1C1E', borderRadius: '20px', p: 3, border: '1px solid rgba(255, 69, 58, 0.2)' }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 700, letterSpacing: '-0.3px', color: '#FF453A' }}>Log Errori</Typography>
            {errors.map((err, idx) => (
                <Accordion key={idx} disableGutters elevation={0} sx={{
                    bgcolor: 'rgba(255, 69, 58, 0.05)', color: '#FFFFFF', borderRadius: '12px', mb: 1,
                    '&:before': { display: 'none' },
                }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#FF453A' }} />}>
                        <Typography sx={{ fontWeight: 600 }}>{err.service} <Typography component="span" sx={{ color: 'rgba(255, 69, 58, 0.8)', fontSize: '0.85rem', ml: 1 }}>{new Date(err.timestamp).toLocaleTimeString()}</Typography></Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Typography sx={{ color: 'rgba(235, 235, 245, 0.8)', fontFamily: 'monospace', fontSize: '0.85rem', whiteSpace: 'pre-wrap' }}>{err.message}</Typography>
                    </AccordionDetails>
                </Accordion>
            ))}
        </Box>
    );
};

export default ErrorLogPanel;