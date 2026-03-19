import { Box, Typography, Chip, Divider, Tooltip } from '@mui/material';
import { motion } from 'framer-motion';
import { History } from 'lucide-react';

const JobCard = ({ process }) => {
    const latestOperation = process.latestOperation || process.operations?.[0] || {};
    const progress = process.state === 'Finished' ? 100 : (process.progress || latestOperation.progress || 0);

    // Costruisci il tooltip dello storico
    const historyText = process.history && process.history.length > 0
        ? process.history.map(h => `${h.stage}: ${h.progress}%`).join(' → ')
        : 'Nessuno storico';

    return (
        <motion.div
            layout
            layoutId={process.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
        >
            <Box
                sx={{
                    p: 2,
                    backgroundColor: '#1C1C1E',  // Apple System Gray 6 Dark
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 255, 255, 0.05)',  // Subtle glass border
                    transition: 'all 0.3s ease'
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
                        {process.history && process.history.length > 0 && (
                            <Tooltip title={historyText} arrow>
                                <History size={14} style={{ flexShrink: 0, opacity: 0.6 }} />
                            </Tooltip>
                        )}
                        <Typography
                            sx={{
                                fontWeight: process.isMainProcess ? '700' : '500',
                                fontSize: '0.9rem',
                                color: process.state === 'Finished' ? 'success.light' : 'text.primary',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            {process.template || 'N/D'}
                        </Typography>
                    </Box>
                    <Chip
                        label={process.state === 'Finished' ? '✓' : `${Math.round(progress)}%`}
                        color={process.state === 'Finished' ? 'success' : 'primary'}
                        size="small"
                        aria-label={`Progress: ${process.state === 'Finished' ? 'Finished' : `${Math.round(progress)}%`}`}  // Added for accessibility
                        sx={{
                            ml: 1,
                            fontWeight: 'bold',
                            fontSize: '0.75rem',
                            minWidth: '50px'
                        }}
                    />
                </Box>

                {latestOperation.subTask && (
                    <>
                        <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.05)' }} />
                        <Typography
                            variant="caption"
                            sx={{
                                color: 'text.secondary',
                                display: 'block',
                                fontSize: '0.7rem',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            {latestOperation.subTask} (Aggregated)
                        </Typography>
                    </>
                )}
            </Box>
        </motion.div>
    );
};

export default JobCard;