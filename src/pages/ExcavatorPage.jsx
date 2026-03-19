import React, { useState, useRef } from 'react';
import {
    Box, Typography, Paper, TextField, Button, CircularProgress,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Alert, Stack, Select, MenuItem, InputLabel, FormControl,
    List, ListItem, ListItemIcon, ListItemText, ListItemButton,
    Divider, Slider, Tabs, Tab, Chip, IconButton, Tooltip
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import TextSnippetIcon from '@mui/icons-material/TextSnippet';
import FolderIcon from '@mui/icons-material/Folder';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import KeyboardReturnIcon from '@mui/icons-material/KeyboardReturn';
import CropIcon from '@mui/icons-material/Crop';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import CloseIcon from '@mui/icons-material/Close';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import PlaylistAddCheckIcon from '@mui/icons-material/PlaylistAddCheck';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const EXCAVATOR_BASE_DIR = '\\\\Desktop-1mrbcdn\\condivisa';

const ExcavatorPage = () => {
    // --- BROWSER STATE (Left Sidebar) ---
    const [browseDir, setBrowseDir] = useState(EXCAVATOR_BASE_DIR);
    const [browseItems, setBrowseItems] = useState([]);
    const [parentDir, setParentDir] = useState(null);
    const [isBrowsing, setIsBrowsing] = useState(false);
    const [errorObj, setErrorObj] = useState(null);

    // --- WORKFLOW STATE (Right Area) ---
    // 0: Nessun file selezionato, 1: ROI Preview, 2: Ready/Search
    const [step, setStep] = useState(0);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [isPreviewLoading, setIsPreviewLoading] = useState(false);

    // --- ROI DRAWING STATE ---
    const imgRef = useRef(null);
    const [roi, setRoi] = useState({ x: 0, y: 0, w: 0, h: 0 }); // Inizialmente vuota
    const [isDrawing, setIsDrawing] = useState(false);
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(100);
    const [panPos, setPanPos] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const [panStart, setPanStart] = useState({ x: 0, y: 0 });

    // --- INDEX & SEARCH STATE ---
    const [isIndexing, setIsIndexing] = useState(false);
    const [indexStats, setIndexStats] = useState(null);
    const [sidebarTab, setSidebarTab] = useState(0); // 0: Sfoglia, 1: Ricerca

    const [searchType, setSearchType] = useState('id');
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchResults, setSearchResults] = useState([]);
    const [isExtracting, setIsExtracting] = useState(null);
    const [extractedPdfUrl, setExtractedPdfUrl] = useState(null); // NEW: Inline PDF Viewer
    const [batchFiles, setBatchFiles] = useState([]); // Array di file selezionati per analisi

    // Fetch Directory Contents
    const fetchDir = async (dirPath) => {
        setIsBrowsing(true);
        setErrorObj(null);
        try {
            const { data } = await axios.get('/api/excavator/browse', { params: { dir: dirPath } });
            if (data.success) {
                setBrowseItems(data.items);
                setParentDir(data.parentDir);
                setBrowseDir(data.currentDir);
            } else {
                setErrorObj(data.error);
            }
        } catch (err) {
            setErrorObj("Errore lettura cartella: " + (err.response?.data?.error || err.message));
        } finally {
            setIsBrowsing(false);
        }
    };

    React.useEffect(() => {
        fetchDir(EXCAVATOR_BASE_DIR);
    }, []);

    // --- PREVIEW & SELECTION ---
    const handleSelectFile = async (filePath) => {
        // Se non è già nel batch, lo aggiungiamo
        if (!batchFiles.includes(filePath)) {
            setBatchFiles(prev => [...prev, filePath]);
        }

        // Se è già selezionato come file attivo per l'anteprima, non facciamo nulla di costoso
        if (selectedFile === filePath && previewUrl) {
            setStep(1);
            return;
        }

        setIsPreviewLoading(true);
        setErrorObj(null);
        setSelectedFile(filePath);
        setPreviewUrl('');
        setStep(1); // Vai al setup ROI
        setRoi({ x: 0, y: 0, w: 0, h: 0 });
        setZoom(100);
        setPanPos({ x: 0, y: 0 });
        setIndexStats(null);
        setSearchResults([]);
        setSearchQuery('');

        try {
            const { data } = await axios.post(`${API_BASE_URL}/api/excavator/preview`, { filepath: filePath, page: 0 });
            if (data.success) {
                setPreviewUrl(data.previewUrl);
            } else {
                setErrorObj(data.error || "Errore durante la generazione dell'anteprima");
                setStep(0);
            }
        } catch (err) {
            setErrorObj(err.response?.data?.error || err.message);
            setStep(0);
        } finally {
            setIsPreviewLoading(false);
        }
    };

    const handleRemoveFromBatch = (filePath) => {
        setBatchFiles(prev => prev.filter(f => f !== filePath));
        if (selectedFile === filePath) {
            setSelectedFile(batchFiles.find(f => f !== filePath) || null);
            // Se svuotiamo tutto, torniamo a step 0
            if (batchFiles.length <= 1) {
                setStep(0);
                setPreviewUrl('');
            }
        }
    };

    // --- DRAWING & PANNING LOGIC ---
    const handleMouseDown = (e) => {
        if (!imgRef.current) return;

        if (e.button === 0) { // Tasto Sinistro: Disegna ROI
            const rect = imgRef.current.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            setStartPos({ x, y });
            setRoi({ x, y, w: 0, h: 0 });
            setIsDrawing(true);
        } else if (e.button === 2) { // Tasto Destro: Pan
            e.preventDefault();
            setIsPanning(true);
            setPanStart({ x: e.clientX - panPos.x, y: e.clientY - panPos.y });
        }
    };

    const handleMouseMove = (e) => {
        if (!imgRef.current) return;

        if (isDrawing) {
            const rect = imgRef.current.getBoundingClientRect();
            const curX = ((e.clientX - rect.left) / rect.width) * 100;
            const curY = ((e.clientY - rect.top) / rect.height) * 100;

            const boundedX = Math.max(0, Math.min(100, curX));
            const boundedY = Math.max(0, Math.min(100, curY));

            const x = Math.min(startPos.x, boundedX);
            const y = Math.min(startPos.y, boundedY);
            const w = Math.abs(boundedX - startPos.x);
            const h = Math.abs(boundedY - startPos.y);

            setRoi({ x, y, w, h });
        } else if (isPanning) {
            setPanPos({
                x: e.clientX - panStart.x,
                y: e.clientY - panStart.y
            });
        }
    };

    const handleMouseUp = (e) => {
        if (isDrawing || isPanning) {
            setIsDrawing(false);
            setIsPanning(false);
        }
    };

    // Usiamo useEffect per pulire lo stato del mouse se esce dalla finestra
    React.useEffect(() => {
        const globalMouseUp = () => {
            setIsDrawing(false);
            setIsPanning(false);
        };
        window.addEventListener('mouseup', globalMouseUp);
        return () => window.removeEventListener('mouseup', globalMouseUp);
    }, [isDrawing, isPanning]);

    const wheelContainerRef = useRef(null);

    React.useEffect(() => {
        const el = wheelContainerRef.current;
        if (!el) return;
        const handleWheel = (e) => {
            e.preventDefault(); // Ora possiamo farlo senza warning perché { passive: false }
            setZoom(prevZoom => {
                let newZoom = prevZoom - e.deltaY * 0.15; // Leggermente meno sensibile
                return Math.max(30, Math.min(600, newZoom)); // Più zoom possibile
            });
        };
        el.addEventListener('wheel', handleWheel, { passive: false });
        // Pulizia
        return () => el.removeEventListener('wheel', handleWheel);
    }, [previewUrl]);

    // --- INDEXING (Conferma ROI) ---
    const handleConfirmSetup = async () => {
        if (!selectedFile) return;
        setIsIndexing(true);
        setErrorObj(null);

        // Formato stringa "X,Y,W,H" (percentuale)
        let roiStr = "0,0,0,0"; // Smart Mode di default se non disegnato
        if (roi.w > 0 && roi.h > 0) {
            roiStr = `${roi.x.toFixed(2)},${roi.y.toFixed(2)},${roi.w.toFixed(2)},${roi.h.toFixed(2)}`;
        }

        try {
            const { data } = await axios.post(`${API_BASE_URL}/api/excavator/index`, {
                fileList: batchFiles, // Invia l'intero batch!
                roi: roiStr
            });
            if (data.success) {
                setIndexStats({ ...data.stats, name: `${batchFiles.length} file selezionati` });
                setSidebarTab(1); // Passa automaticamente al tab Ricerca
            } else {
                setErrorObj(data.error || "Errore durante l'indicizzazione");
            }
        } catch (err) {
            setErrorObj("Errore connessione server backend.");
        } finally {
            setIsIndexing(false);
        }
    };

    // --- SEARCH & EXTRACT ---
    const handleSearch = async () => {
        if (!searchQuery.trim()) return;
        setIsSearching(true);
        setSearchResults([]);
        setErrorObj(null);
        try {
            const { data } = await axios.get('/api/excavator/search', {
                params: { type: searchType, q: searchQuery }
            });
            if (data.success) {
                setSearchResults(data.results);
                // Non puliamo l'extractedPdfUrl qui per evitare sfarfallii se l'utente sta cercando un altro ID
            } else {
                setErrorObj(data.error || "Errore durante la ricerca");
            }
        } catch (err) {
            setErrorObj(err.response?.data?.error || err.message);
        } finally {
            setIsSearching(false);
        }
    };

    const handleExtract = async (row, rowIndex) => {
        setIsExtracting(rowIndex);
        setErrorObj(null);
        try {
            const { data } = await axios.post('/api/excavator/extract', {
                filepath: row.filepath,
                start: row.start_page,
                end: row.end_page
            });

            if (data.success && data.downloadUrl) {
                // Invece di scaricarlo forzatamente mostriamo a schermo
                setExtractedPdfUrl(data.downloadUrl);
            } else {
                setErrorObj(data.error || "Errore estrazione PDF");
            }
        } catch (err) {
            setErrorObj(err.response?.data?.error || err.message);
        } finally {
            setIsExtracting(null);
        }
    };

    // --- RENDER ---
    return (
        <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden', p: 2, gap: 2 }}>

            {/* LATO SINISTRO: FILE EXPLORER (Adattabile) */}
            <Paper elevation={0} sx={{
                width: { xs: '100%', md: '35%', lg: '25%' },
                minWidth: 300,
                display: 'flex', flexDirection: 'column',
                backgroundColor: 'rgba(28,28,30,0.8)', borderColor: '#333', borderWidth: 1, borderStyle: 'solid', borderRadius: 3
            }}>
                <Box sx={{ p: 2, borderBottom: '1px solid #333' }}>
                    <Typography variant="h6" fontWeight="bold" sx={{ color: '#fff', display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FolderIcon color="primary" /> Selezione File
                    </Typography>
                </Box>

                {/* --- TABS SIDEBAR --- */}
                <Box sx={{ borderBottom: 1, borderColor: '#333' }}>
                    <Tabs
                        value={sidebarTab}
                        onChange={(e, v) => setSidebarTab(v)}
                        variant="fullWidth"
                        sx={{
                            '& .MuiTab-root': { color: '#888', textTransform: 'none', fontWeight: 'bold' },
                            '& .Mui-selected': { color: '#90caf9 !important' },
                            '& .MuiTabs-indicator': { backgroundColor: '#90caf9' }
                        }}
                    >
                        <Tab label="Sfoglia" />
                        <Tab label="Ricerca" disabled={!indexStats} />
                    </Tabs>
                </Box>

                <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    {sidebarTab === 0 && (
                        <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 0 }}>
                            {isBrowsing ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                                    <CircularProgress size={30} />
                                </Box>
                            ) : (
                                <List sx={{ p: 0 }}>
                                    {parentDir && (
                                        <Box sx={{ p: 1, borderBottom: '1px solid #333' }}>
                                            <Button
                                                startIcon={<KeyboardReturnIcon />}
                                                onClick={() => fetchDir(parentDir)}
                                                fullWidth
                                                size="small"
                                                sx={{
                                                    justifyContent: 'flex-start',
                                                    color: '#90caf9',
                                                    borderColor: 'rgba(144, 202, 249, 0.3)',
                                                    '&:hover': { borderColor: '#90caf9', backgroundColor: 'rgba(144, 202, 249, 0.05)' }
                                                }}
                                            >
                                                Torna alla cartella superiore
                                            </Button>
                                        </Box>
                                    )}
                                    {browseItems.length === 0 && (
                                        <Box sx={{ p: 4, textAlign: 'center', color: 'gray' }}>Cartella vuota.</Box>
                                    )}
                                    {browseItems.map((item, idx) => (
                                        <ListItem
                                            key={idx}
                                            disablePadding
                                            sx={{
                                                borderBottom: '1px solid #333',
                                                '&:hover': { backgroundColor: 'rgba(255,255,255,0.03)' },
                                                transition: 'background-color 0.2s'
                                            }}
                                            secondaryAction={
                                                !item.isDir && (
                                                    batchFiles.includes(item.path) ? (
                                                        <Chip
                                                            label="✓"
                                                            size="small"
                                                            sx={{
                                                                backgroundColor: 'rgba(76, 175, 80, 0.15)',
                                                                color: '#4caf50',
                                                                border: '1px solid rgba(76, 175, 80, 0.3)',
                                                                fontSize: '0.7rem',
                                                                height: 20,
                                                                minWidth: 20,
                                                                '& .MuiChip-label': { px: 0.3 }
                                                            }}
                                                        />
                                                    ) : (
                                                        <Button
                                                            variant="contained"
                                                            size="small"
                                                            onClick={() => handleSelectFile(item.path)}
                                                            sx={{
                                                                textTransform: 'none',
                                                                px: 1,
                                                                minWidth: '36px',
                                                                borderRadius: 1.5,
                                                                fontSize: '0.65rem',
                                                                fontWeight: 'bold',
                                                                background: 'linear-gradient(135deg, #1e88e5, #42a5f5)',
                                                                boxShadow: '0 2px 8px rgba(30, 136, 229, 0.3)',
                                                                '&:hover': { background: 'linear-gradient(135deg, #1565c0, #1e88e5)' }
                                                            }}
                                                        >
                                                            +
                                                        </Button>
                                                    )
                                                )
                                            }
                                        >
                                            <ListItemButton
                                                onClick={() => item.isDir ? fetchDir(item.path) : handleSelectFile(item.path)}
                                                sx={{ py: 1, pr: 7 }}
                                            >
                                                <ListItemIcon sx={{ minWidth: 32 }}>
                                                    {item.isDir ? <FolderIcon sx={{ color: '#ffb74d', fontSize: 20 }} /> : <PictureAsPdfIcon sx={{ color: batchFiles.includes(item.path) ? '#4caf50' : '#ef5350', fontSize: 20 }} />}
                                                </ListItemIcon>
                                                <ListItemText
                                                    primary={item.name}
                                                    primaryTypographyProps={{
                                                        fontSize: '0.8rem',
                                                        noWrap: true,
                                                        title: item.name,
                                                        sx: { color: item.isDir ? '#fff' : (batchFiles.includes(item.path) ? '#66bb6a' : '#bbb') }
                                                    }}
                                                />
                                            </ListItemButton>
                                        </ListItem>
                                    ))}
                                </List>
                            )}

                            {/* --- SEZIONE CARRELLO (Selezionati) --- */}
                            {batchFiles.length > 0 && (
                                <Box sx={{
                                    p: 1.5,
                                    borderTop: '1px solid rgba(144, 202, 249, 0.15)',
                                    background: 'linear-gradient(180deg, rgba(30, 136, 229, 0.06) 0%, rgba(0,0,0,0.15) 100%)',
                                    backdropFilter: 'blur(8px)'
                                }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <PlaylistAddCheckIcon sx={{ fontSize: 20, color: '#90caf9' }} />
                                            <Typography variant="caption" sx={{ color: '#90caf9', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                                                Selezionati
                                            </Typography>
                                            <Chip label={batchFiles.length} size="small" sx={{ height: 22, fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'rgba(144, 202, 249, 0.2)', color: '#90caf9', ml: 0.5 }} />
                                        </Box>
                                        <Tooltip title="Svuota lista" placement="top">
                                            <IconButton size="small" onClick={() => { setBatchFiles([]); setStep(0); setPreviewUrl(''); setSelectedFile(null); }} sx={{ p: 0.6, color: '#666', '&:hover': { color: '#ef5350', backgroundColor: 'rgba(239, 83, 80, 0.08)' } }}>
                                                <DeleteSweepIcon sx={{ fontSize: 18 }} />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>
                                    <Stack spacing={0} sx={{ maxHeight: 200, overflowY: 'auto', pr: 0.5, '&::-webkit-scrollbar': { width: 3 }, '&::-webkit-scrollbar-thumb': { backgroundColor: 'rgba(144,202,249,0.3)', borderRadius: 4 } }}>
                                        {batchFiles.map((f, i) => {
                                            const fileName = f.split('\\').pop();
                                            const isActive = f === selectedFile;
                                            return (
                                                <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.6, px: 1, borderRadius: 0, backgroundColor: isActive ? 'rgba(144, 202, 249, 0.08)' : 'transparent', borderLeft: isActive ? '3px solid #90caf9' : '3px solid transparent', transition: 'all 0.15s ease', '&:hover': { backgroundColor: 'rgba(255,255,255,0.03)' } }}>
                                                    <PictureAsPdfIcon sx={{ fontSize: 18, color: isActive ? '#90caf9' : '#4caf50', flexShrink: 0 }} />
                                                    <Tooltip title={fileName} placement="top" arrow>
                                                        <Typography variant="caption" sx={{ color: isActive ? '#e3f2fd' : '#aaa', flexGrow: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.85rem', fontWeight: isActive ? 600 : 400, cursor: 'default' }}>
                                                            {fileName}
                                                        </Typography>
                                                    </Tooltip>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                                                        {!isActive && (
                                                            <Tooltip title="Anteprima" placement="top">
                                                                <IconButton size="small" onClick={() => handleSelectFile(f)} sx={{ p: 0.4, color: '#666', '&:hover': { color: '#90caf9' } }}>
                                                                    <VisibilityIcon sx={{ fontSize: 16 }} />
                                                                </IconButton>
                                                            </Tooltip>
                                                        )}
                                                        <Tooltip title="Rimuovi" placement="top">
                                                            <IconButton size="small" onClick={() => handleRemoveFromBatch(f)} sx={{ p: 0.4, color: '#555', '&:hover': { color: '#ef5350' } }}>
                                                                <CloseIcon sx={{ fontSize: 16 }} />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Box>
                                                </Box>
                                            );
                                        })}
                                    </Stack>
                                </Box>
                            )}
                        </Box>
                    )}

                    {sidebarTab === 1 && indexStats && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
                            <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2, borderBottom: '1px solid #333' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#fff', display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <SearchIcon color="primary" fontSize="small" /> Ricerca
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: (indexStats.markers_found || 0) > 0 ? '#4caf50' : '#ff9800', fontWeight: 'bold' }}>
                                        {(indexStats.markers_found || 0) > 0 ? `✓ ${indexStats.markers_found} Trovati` : `⚠ 0 Trovati`}
                                    </Typography>
                                </Box>

                                {(indexStats.markers_found || 0) === 0 && indexStats.debug_text && (
                                    <Typography variant="caption" sx={{ display: 'block', color: '#ccc', backgroundColor: '#333', p: 1, borderRadius: 1, border: '1px dashed #666', whiteSpace: 'pre-wrap', maxHeight: 80, overflowY: 'auto' }}>
                                        <b>Testo letto in ROI:</b><br />{indexStats.debug_text}
                                    </Typography>
                                )}

                                <Stack direction="row" spacing={1}>
                                    <FormControl size="small" sx={{ minWidth: 100 }}>
                                        <Select
                                            value={searchType}
                                            onChange={(e) => setSearchType(e.target.value)}
                                            sx={{ color: '#fff', '.MuiOutlinedInput-notchedOutline': { borderColor: '#555' }, fontSize: '0.85rem' }}
                                        >
                                            <MenuItem value="id">ID</MenuItem>
                                            <MenuItem value="keyword">Testo</MenuItem>
                                        </Select>
                                    </FormControl>
                                    <TextField
                                        size="small"
                                        fullWidth
                                        placeholder={searchType === 'id' ? "Es. 10" : "Semaforo..."}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                        sx={{ input: { color: '#fff', fontSize: '0.85rem' }, '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#555' } } }}
                                    />
                                </Stack>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={handleSearch}
                                    disabled={isSearching || !searchQuery.trim()}
                                    sx={{ textTransform: 'none', fontWeight: 'bold', minHeight: 40 }}
                                >
                                    {isSearching ? <CircularProgress size={20} color="inherit" /> : 'Cerca nel PDF'}
                                </Button>
                            </Box>

                            {/* --- TABELLA RISULTATI (Scrollable) --- */}
                            <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 1 }}>
                                {searchResults.length > 0 && (
                                    <TableContainer elevation={0} sx={{ backgroundColor: 'transparent' }}>
                                        <Table size="small" stickyHeader>
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell sx={{ color: '#aaa', fontSize: '0.75rem', backgroundColor: '#222', p: 1 }}>ID</TableCell>
                                                    <TableCell sx={{ color: '#aaa', fontSize: '0.75rem', backgroundColor: '#222', p: 1 }}>Pag.</TableCell>
                                                    <TableCell sx={{ color: '#aaa', fontSize: '0.75rem', backgroundColor: '#222', p: 1, textAlign: 'right' }}>Azione</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {searchResults.map((row, index) => (
                                                    <TableRow key={index} sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { backgroundColor: 'rgba(255,255,255,0.05)' } }}>
                                                        <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '0.85rem', p: 1 }}>{row.marker_id}</TableCell>
                                                        <TableCell sx={{ color: 'gray', fontSize: '0.75rem', p: 1 }}>{row.start_page + 1}-{row.end_page + 1}</TableCell>
                                                        <TableCell sx={{ p: 1, textAlign: 'right' }}>
                                                            <Button
                                                                variant="contained"
                                                                size="small"
                                                                color="success"
                                                                disabled={isExtracting !== null}
                                                                onClick={() => handleExtract(row, index)}
                                                                sx={{ textTransform: 'none', px: 1, minWidth: '40px' }}
                                                            >
                                                                {isExtracting === index ? <CircularProgress size={14} color="inherit" /> : 'Apri'}
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                )}
                                {!isSearching && searchResults.length === 0 && searchQuery && !errorObj && (
                                    <Typography variant="body2" sx={{ color: '#ff9800', textAlign: 'center', mt: 2, fontStyle: 'italic' }}>
                                        Nessun risultato.
                                    </Typography>
                                )}
                            </Box>
                        </Box>
                    )}
                </Box>
            </Paper>


            {/* LATO DESTRO: AREA DI LAVORO (ROI / Ricerca) */}
            <Paper elevation={0} sx={{
                flexGrow: 1,
                display: 'flex', flexDirection: 'column', p: 3, overflow: 'hidden',
                backgroundColor: 'rgba(28,28,30,0.8)', borderColor: '#333', borderWidth: 1, borderStyle: 'solid', borderRadius: 3
            }}>

                {errorObj && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setErrorObj(null)}>
                        {typeof errorObj === 'string' ? errorObj : JSON.stringify(errorObj)}
                    </Alert>
                )}

                {/* VIEWER PDF ESTRATTO (priorità massima se presente) */}
                {extractedPdfUrl ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <PictureAsPdfIcon sx={{ mr: 1, color: '#f44336' }} />
                                <Typography variant="h6" fontWeight="bold">PDF Estratto</Typography>
                            </Box>
                            <Stack direction="row" spacing={2} alignItems="center">
                                <Button
                                    variant="outlined" color="primary"
                                    onClick={() => {
                                        const link = document.createElement('a');
                                        link.href = extractedPdfUrl;
                                        link.setAttribute('download', 'estratto.pdf');
                                        link.click();
                                    }}
                                >
                                    Scarica Copia
                                </Button>
                                <Button variant="contained" color="error" onClick={() => setExtractedPdfUrl(null)}>
                                    <CloseIcon sx={{ mr: 1 }} /> Chiudi PDF
                                </Button>
                            </Stack>
                        </Stack>
                        <Box sx={{ flexGrow: 1, backgroundColor: '#333', borderRadius: 2, overflow: 'hidden', border: '1px solid #444' }}>
                            {/* Parametri #toolbar=0 e #view=FitH spingono il viewer Chrome a essere pulito */}
                            <iframe
                                src={`${extractedPdfUrl}#view=FitV`}
                                width="100%"
                                height="100%"
                                style={{ border: 'none' }}
                                title="Anteprima PDF"
                            />
                        </Box>
                    </Box>
                ) : (
                    <>
                        {/* STEP 0: Nessun File */}
                        {step === 0 && (
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'gray', textAlign: 'center' }}>
                                <TouchAppIcon sx={{ fontSize: 60, mb: 2, opacity: 0.5 }} />
                                <Typography variant="h5" fontWeight="bold" sx={{ color: '#ccc', mb: 1 }}>Nessun PDF Selezionato</Typography>
                                <Typography variant="body1">Naviga nel file manager a sinistra e clicca su "Scegli" accanto al PDF che vuoi elaborare.</Typography>
                            </Box>
                        )}

                        {/* STEP 1: DISEGNO ROI */}
                        {step === 1 && (
                            <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <CropIcon sx={{ mr: 1, color: 'primary.main' }} />
                                        <Typography variant="h6" fontWeight="bold">Definisci Area (ROI) per l'Indicizzazione</Typography>
                                    </Box>
                                    <Box sx={{ py: 0.5, px: 1.5, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 1, border: '1px solid rgba(255,255,255,0.1)' }}>
                                        <Typography variant="caption" sx={{ color: '#aaa', fontWeight: 'medium' }}>ZOOM: {zoom}%</Typography>
                                    </Box>
                                </Box>
                                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                                    <Typography variant="body2" sx={{ color: '#888' }}>
                                        🖱️ <b>Sinistro</b>: Disegna ROI • 🖱️ <b>Destro</b>: Sposta Immagine • 🎡 <b>Rotellina</b>: Zoom
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: '#888' }}>
                                        File: <b>{selectedFile?.split('\\').pop()}</b>
                                    </Typography>
                                </Stack>

                                <Box sx={{
                                    flexGrow: 1, position: 'relative', border: '1px solid #444',
                                    borderRadius: 2, overflow: 'hidden', backgroundColor: '#111',
                                    display: 'flex', justifyContent: 'center', alignItems: 'center'
                                }}>
                                    {isPreviewLoading ? (
                                        <CircularProgress />
                                    ) : (
                                        previewUrl && (
                                            <Box
                                                ref={wheelContainerRef}
                                                sx={{
                                                    position: 'relative',
                                                    display: 'inline-block',
                                                    cursor: isPanning ? 'grabbing' : 'crosshair',
                                                    transformOrigin: 'top center',
                                                    transform: `scale(${zoom / 100}) translate(${panPos.x}px, ${panPos.y}px)`,
                                                    transition: isPanning ? 'none' : 'transform 0.1s ease-out',
                                                    touchAction: 'none'
                                                }}
                                                onMouseDown={handleMouseDown}
                                                onMouseMove={handleMouseMove}
                                                onMouseUp={handleMouseUp}
                                                onMouseLeave={handleMouseUp}
                                                onContextMenu={(e) => e.preventDefault()}
                                            >
                                                <img
                                                    ref={imgRef}
                                                    src={previewUrl}
                                                    alt="PDF Preview"
                                                    style={{ display: 'block', maxWidth: 'none', userSelect: 'none', pointerEvents: 'none' }}
                                                    draggable="false"
                                                />
                                                {/* Rettangolo ROI in disegno */}
                                                {isDrawing && (
                                                    <Box sx={{
                                                        position: 'absolute',
                                                        left: `${roi.x}%`,
                                                        top: `${roi.y}%`,
                                                        width: `${roi.w}%`,
                                                        height: `${roi.h}%`,
                                                        border: '2px dashed #03a9f4',
                                                        backgroundColor: 'rgba(3, 169, 244, 0.2)',
                                                        pointerEvents: 'none'
                                                    }} />
                                                )}
                                                {/* Rettangolo ROI salvato */}
                                                {!isDrawing && roi.w > 0 && roi.h > 0 && (
                                                    <Box sx={{
                                                        position: 'absolute',
                                                        left: `${roi.x}%`,
                                                        top: `${roi.y}%`,
                                                        width: `${roi.w}%`,
                                                        height: `${roi.h}%`,
                                                        border: '2px solid #00e676',
                                                        backgroundColor: 'rgba(0, 230, 118, 0.2)',
                                                        pointerEvents: 'none'
                                                    }} />
                                                )}
                                            </Box>
                                        )
                                    )}
                                </Box>

                                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.2)', p: 2, borderRadius: 2, border: '1px solid #333' }}>
                                    <Button
                                        variant="text"
                                        color="primary"
                                        onClick={() => { setStep(0); setIndexStats(null); }}
                                        size="medium"
                                        startIcon={<KeyboardReturnIcon />}
                                        sx={{ textTransform: 'none', fontWeight: 'bold' }}
                                    >
                                        Cambia File
                                    </Button>
                                    <Button
                                        variant="contained"
                                        color={roi.w > 0 ? "success" : "info"}
                                        size="large"
                                        onClick={handleConfirmSetup}
                                        disabled={isIndexing}
                                        startIcon={isIndexing ? <CircularProgress size={20} color="inherit" /> : <SearchIcon />}
                                        sx={{
                                            px: 5, py: 1.5,
                                            fontWeight: 'bold',
                                            borderRadius: 2,
                                            fontSize: '1.1rem',
                                            boxShadow: roi.w > 0 ? '0 4px 14px 0 rgba(0,230,118,0.39)' : 'none'
                                        }}
                                    >
                                        {isIndexing ? 'Analisi in corso...' : (roi.w > 0 ? 'Estrai da ROI' : 'Ricerca Automatica')}
                                    </Button>
                                </Box>
                            </Box>
                        )}
                    </>
                )}
            </Paper>

        </Box>
    );
};

export default ExcavatorPage;
