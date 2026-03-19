// src/pages/EstraProcessingPage.jsx
import { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, CircularProgress, Alert, Button,
    Divider, IconButton, Grid, Tooltip, Dialog, DialogTitle,
    DialogContent, DialogContentText, DialogActions
} from '@mui/material';
import { useProcessingStatus } from './estra/useProcessingStatus';
import RefreshIcon from '@mui/icons-material/Refresh';
import CategoryRow from './estra/CategoryRow';
import axios from 'axios';
import ProcessingButton from './estra/ProcessingButton';
import { API_BASE_URL } from '../config';

const SOURCE_GROUPS = {
    "ESTRA": { title: "ESTRA", keys: ["Estra_PTM", "Estra_ELLEPI"] },
    "PROMETEO": { title: "PROMETEO", keys: ["Prometeo_PTM", "Prometeo_PSR"] }
};

const EstraProcessingPage = () => {
    const { loading, error, nextPostalizationDate, categories, refresh } = useProcessingStatus();
    const [selected, setSelected] = useState(new Set());
    const [isProcessing, setIsProcessing] = useState(false);
    const [modalInfo, setModalInfo] = useState({ open: false, title: '', message: '' });

    useEffect(() => {
        if (categories) {
            const readyKeys = Object.keys(categories).filter(key => categories[key] && categories[key].ready);
            setSelected(new Set(readyKeys));
        }
    }, [categories]);

    const handleToggle = (categoryKey) => {
        const newSelected = new Set(selected);
        if (newSelected.has(categoryKey)) {
            newSelected.delete(categoryKey);
        } else {
            newSelected.add(categoryKey);
        }
        setSelected(newSelected);
    };

    const handleProcess = async () => {
        if (selected.size === 0) {
            setModalInfo({ open: true, title: "Attenzione", message: "Nessuna categoria selezionata." });
            return;
        }
        setIsProcessing(true);
        try {
            const response = await axios.post(`${API_BASE_URL}/api/process`, {
                categories: Array.from(selected),
                postalizationDate: nextPostalizationDate,
            });
            let summary = response.data.results.map(res =>
                `${res.category}: ${res.success ? 'Successo' : 'FALLITO'} - ${res.message}`
            ).join('\n');
            setModalInfo({ open: true, title: "Elaborazione Completata", message: summary });
            refresh();
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Errore di comunicazione con il backend.';
            setModalInfo({ open: true, title: "Errore Elaborazione", message: errorMessage });
        } finally {
            setIsProcessing(false);
        }
    };

    const handleCloseModal = () => {
        setModalInfo({ open: false, title: '', message: '' });
    };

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
                backgroundColor: 'transparent', // Header trasparente su nero, senza boardi
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                flexShrink: 0,
                borderRadius: 0,
                zIndex: 10
            }}>
                <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-1px', color: '#FFFFFF', m: 0 }}>
                    Elaborazione Estra
                </Typography>
            </Paper>

            <Box sx={{ flex: 1, overflowY: 'auto', p: { xs: 2, md: 3 }, px: { md: 4 } }}>
                <Dialog
                    open={modalInfo.open}
                    onClose={handleCloseModal}
                    PaperProps={{ sx: (theme) => ({ ...theme.components.MuiPaper.styleOverrides.root, bgcolor: '#1C1C1E', color: '#FFFFFF', borderRadius: '18px', backgroundImage: 'none' }) }}
                >
                    <DialogTitle sx={{ fontWeight: 700, letterSpacing: '-0.5px' }}>{modalInfo.title}</DialogTitle>
                    <DialogContent>
                        <DialogContentText component="pre" sx={{ whiteSpace: 'pre-wrap', color: 'rgba(235, 235, 245, 0.8)', fontFamily: 'monospace' }}>
                            {modalInfo.message}
                        </DialogContentText>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseModal} sx={{ color: '#0A84FF', fontWeight: 600 }}>
                            Chiudi
                        </Button>
                    </DialogActions>
                </Dialog>

                {loading && <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>}
                {error && <Alert severity="error">{error}</Alert>}

                {!loading && !error && (
                    <Box sx={{ maxWidth: 1000, mx: 'auto', mt: 2 }}>
                        <Paper elevation={0} sx={{
                            bgcolor: '#1C1C1E',
                            borderRadius: '24px',
                            border: '1px solid rgba(255,255,255,0.08)',
                            overflow: 'hidden',
                            boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
                        }}>
                            {/* WIZARD HEADER (CONTROL CENTER) */}
                            <Box sx={{
                                p: { xs: 3, md: 4 },
                                borderBottom: '1px solid rgba(255,255,255,0.05)',
                                bgcolor: 'rgba(255,255,255,0.02)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: 3
                            }}>
                                <Box>
                                    <Typography variant="overline" sx={{ color: 'rgba(235, 235, 245, 0.6)', fontWeight: 600, letterSpacing: 1.5, mb: 0.5, display: 'block' }}>
                                        DATA POSTALIZZAZIONE
                                    </Typography>
                                    <Typography variant="h3" sx={{ fontWeight: 800, color: '#FFFFFF', letterSpacing: '-1.5px', m: 0 }}>
                                        {nextPostalizationDate}
                                    </Typography>
                                </Box>

                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Tooltip title="Aggiorna Stato">
                                        <IconButton
                                            onClick={refresh}
                                            sx={{
                                                bgcolor: 'rgba(255,255,255,0.05)',
                                                color: '#FFFFFF',
                                                p: 2,
                                                borderRadius: '16px',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                '&:hover': { bgcolor: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.2)' }
                                            }}
                                        >
                                            <RefreshIcon sx={{ fontSize: 28 }} />
                                        </IconButton>
                                    </Tooltip>

                                    <Box sx={{ minWidth: '220px' }}>
                                        <ProcessingButton
                                            isProcessing={isProcessing}
                                            onClick={handleProcess}
                                            disabled={selected.size === 0 || isProcessing}
                                            selectedCount={selected.size}
                                        />
                                    </Box>
                                </Box>
                            </Box>

                            {/* WIZARD BODY (SOURCES) */}
                            <Box sx={{ p: { xs: 3, md: 4 } }}>
                                <Grid container spacing={4}>
                                    {Object.values(SOURCE_GROUPS).map(group => (
                                        <Grid item xs={12} md={6} key={group.title}>
                                            <Box>
                                                <Typography variant="subtitle2" sx={{ color: '#0A84FF', fontWeight: 700, mb: 2, letterSpacing: 0.5 }}>
                                                    {group.title}
                                                </Typography>
                                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                                    {group.keys.map(catKey => (
                                                        <Box key={catKey} sx={{ bgcolor: 'rgba(0,0,0,0.2)', borderRadius: '16px', p: 1, border: '1px solid rgba(255,255,255,0.03)' }}>
                                                            <CategoryRow
                                                                catKey={catKey}
                                                                details={categories[catKey]}
                                                                isSelected={selected.has(catKey)}
                                                                onToggle={handleToggle}
                                                            />
                                                        </Box>
                                                    ))}
                                                </Box>
                                            </Box>
                                        </Grid>
                                    ))}
                                </Grid>
                            </Box>

                        </Paper>
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default EstraProcessingPage;