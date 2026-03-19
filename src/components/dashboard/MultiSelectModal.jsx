// src/components/dashboard/MultiSelectModal.jsx
import { useState, useMemo } from 'react';
import { Dialog, DialogTitle, DialogContent, Button, TextField, Box, Chip } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';

const MultiSelectModal = ({ options, label, value, onChange, renderTrigger }) => {
    const [open, setOpen] = useState(false);
    const [tempSelection, setTempSelection] = useState(value);
    const [searchTerm, setSearchTerm] = useState('');

    const handleClickOpen = () => {
        setTempSelection(value);
        setSearchTerm('');
        setOpen(true);
    };

    const handleCloseAndApply = () => {
        onChange(tempSelection);
        setOpen(false);
    };

    const handleChipClick = (option) => {
        const currentIndex = tempSelection.indexOf(option);
        const newSelection = [...tempSelection];
        if (currentIndex === -1) { newSelection.push(option); } else { newSelection.splice(currentIndex, 1); }
        setTempSelection(newSelection);
    };
    
    const handleClear = () => {
        setTempSelection([]);
    };

    const filteredOptions = useMemo(() => {
        if (!searchTerm) return options;
        return options.filter(opt => opt.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [options, searchTerm]);

    return (
        <>
            {renderTrigger && renderTrigger(handleClickOpen)}

            <Dialog 
                open={open} 
                onClose={handleCloseAndApply} 
                fullWidth 
                maxWidth="sm"
                PaperProps={{
                    sx: (theme) => ({
                        ...theme.components.MuiPaper.styleOverrides.root,
                        backgroundImage: 'radial-gradient(circle at top, rgba(255, 255, 255, 0.08), transparent 60%)',
                    })
                }}
                slotProps={{ backdrop: { sx: { backgroundColor: 'rgba(0, 0, 0, 0.5)' } } }}
            >
                <DialogTitle>Seleziona {label}</DialogTitle>
                <DialogContent dividers sx={{ borderColor: 'rgba(255, 255, 255, 0.12)' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'nowrap' }}>
                        <TextField
                            variant="outlined" placeholder="Cerca..." size="small"
                            onChange={(e) => setSearchTerm(e.target.value)}
                            sx={{ flexGrow: 1 }} 
                        />
                        <AnimatePresence>
                            {tempSelection.length > 0 && (
                                <motion.div
                                    initial={{ width: 0, opacity: 0 }}
                                    animate={{ width: 'auto', opacity: 1 }}
                                    exit={{ width: 0, opacity: 0 }}
                                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                                    style={{ overflow: 'hidden', marginLeft: '16px' }}
                                >
                                    <Button 
                                        onClick={handleClear} variant="contained" color="error" size="small"
                                        sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
                                    >
                                        Rimuovi Filtri
                                    </Button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </Box>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, height: '300px', overflowY: 'auto', p: 1 }}>
                        {filteredOptions.map((option) => {
                            const isSelected = tempSelection.includes(option);
                            return (
                                <Chip
                                    key={option} label={option} clickable
                                    color={isSelected ? 'primary' : 'default'}
                                    variant={isSelected ? 'filled' : 'outlined'}
                                    onClick={() => handleChipClick(option)}
                                />
                            );
                        })}
                    </Box>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default MultiSelectModal;