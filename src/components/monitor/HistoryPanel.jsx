import { Box, Typography, Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const HistoryPanel = ({ processes }) => {
    const completed = processes.filter(p => p.state === 'Finished');

    if (completed.length === 0) return null;

    return (
        <Box sx={{ mb: 2, bgcolor: '#1C1C1E', borderRadius: '20px', p: 3, border: '1px solid rgba(255,255,255,0.05)' }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 700, letterSpacing: '-0.3px', color: '#FFFFFF' }}>Storico Processi Completati</Typography>
            {completed.map(process => (
                <Accordion key={process.id} disableGutters elevation={0} sx={{
                    bgcolor: 'transparent', color: '#FFFFFF',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    '&:before': { display: 'none' },
                }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#0A84FF' }} />}>
                        <Typography sx={{ fontWeight: 500 }}>{process.template} <Typography component="span" sx={{ color: 'rgba(235, 235, 245, 0.6)', fontSize: '0.85rem' }}>(Completato alle {new Date(process.finishedAt).toLocaleTimeString()})</Typography></Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Box component="ul" sx={{ pl: 2, m: 0, color: 'rgba(235, 235, 245, 0.8)', fontSize: '0.9rem', fontFamily: 'monospace' }}>
                            {process.history.map((h, idx) => (
                                <Box component="li" key={idx} sx={{ mb: 0.5 }}>
                                    <strong style={{ color: '#0A84FF' }}>{h.stage}</strong>: {h.progress}% {h.completed ? '(Completato)' : ''} alle {new Date(h.timestamp).toLocaleTimeString()}
                                </Box>
                            ))}
                        </Box>
                    </AccordionDetails>
                </Accordion>
            ))}
        </Box>
    );
};

export default HistoryPanel;