// src/pages/estra/CategoryRow.jsx
import { Box, Typography, Checkbox, FormControlLabel, Tooltip, Chip } from '@mui/material';
import CircleIcon from '@mui/icons-material/Circle';

const CategoryRow = ({ catKey, details, isSelected, onToggle }) => {
    const label = catKey.split('_')[1] || catKey;
    const isReady = details?.ready || false;
    const hasPdf = details?.containsPdf || false;

    // --- LOGICA COLORE ICONA INVERTITA ---
    const chipColor = hasPdf ? 'success' : 'error';
    const tooltipText = hasPdf ? "" : "Nessun PDF trovato";

    return (
        <Box
            sx={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                p: '8px 4px', borderRadius: '12px',
                transition: 'opacity 0.3s ease',
                opacity: isReady ? 1 : 0.5,
            }}
        >
            <FormControlLabel
                sx={{ flexGrow: 1, ml: 0 }}
                control={<Checkbox checked={isSelected} onChange={() => onToggle(catKey)} disabled={!isReady} sx={{ color: 'rgba(235, 235, 245, 0.3)', '&.Mui-checked': { color: '#0A84FF' } }} />}
                label={<Typography sx={{ fontWeight: 600, color: isReady ? '#FFFFFF' : 'rgba(235, 235, 245, 0.5)', letterSpacing: '-0.2px' }}>{label}</Typography>}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="caption" sx={{ color: isReady ? 'rgba(235, 235, 245, 0.6)' : 'rgba(235, 235, 245, 0.3)', fontWeight: 500, fontFamily: 'monospace' }}>
                    {details?.message || "(0)"}
                </Typography>

                <Tooltip title={tooltipText}>
                    <Chip
                        label="PDF"
                        size="small"
                        sx={{
                            fontWeight: 700,
                            fontSize: '0.65rem',
                            height: 24,
                            px: 0.5,
                            border: 'none',
                            bgcolor: hasPdf ? 'rgba(50, 215, 75, 0.15)' : 'rgba(255, 69, 58, 0.15)',
                            color: hasPdf ? '#32D74B' : '#FF453A',
                        }}
                    />
                </Tooltip>
            </Box>
        </Box>
    );
};

export default CategoryRow;