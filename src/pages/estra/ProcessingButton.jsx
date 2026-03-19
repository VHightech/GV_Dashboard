// src/pages/estra/ProcessingButton.jsx
import { Button, Typography } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';

const ProcessingButton = ({ isProcessing, onClick, disabled, selectedCount }) => {

    return (
        <Button
            variant="contained"
            onClick={onClick}
            disabled={disabled}
            sx={{
                width: '100%',
                borderRadius: '12px',
                py: 1,
                maxHeight: '42px',
                fontSize: '0.95rem',
                fontWeight: 600,
                textTransform: 'none',
                position: 'relative',
                overflow: 'hidden',
                bgcolor: '#0A84FF',
                color: '#FFFFFF',
                boxShadow: 'none',
                '&:hover': {
                    bgcolor: '#0070E0',
                    boxShadow: 'none',
                },
                '&.Mui-disabled': {
                    bgcolor: isProcessing ? 'rgba(10, 132, 255, 0.2)' : 'rgba(255,255,255,0.1)',
                    color: isProcessing ? '#0A84FF' : 'rgba(255,255,255,0.3)',
                    border: 'none',
                }
            }}
        >
            <AnimatePresence>
                {isProcessing && (
                    <motion.div
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            height: '100%',
                            backgroundColor: 'rgba(10, 132, 255, 0.3)',
                        }}
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 2, ease: 'linear' }} // Durata 2 secondi
                        exit={{ opacity: 0 }}
                    />
                )}
            </AnimatePresence>

            <Typography component="span" sx={{ position: 'relative', zIndex: 1, fontWeight: 600, fontSize: '0.95rem' }}>
                {isProcessing ? 'Elaborazione...' : `Elabora`}
            </Typography>
        </Button>
    );
};

export default ProcessingButton;