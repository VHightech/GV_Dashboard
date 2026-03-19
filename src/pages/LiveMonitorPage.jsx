import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import {
    Box, Typography, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip, Tabs, Tab,
    CircularProgress, TextField, IconButton, Collapse, Grid,
    Container, InputAdornment, Button, Fade, useMediaQuery, useTheme
} from '@mui/material';
import { keyframes } from '@mui/system';
import { API_BASE_URL } from '../config';

// --- ANIMAZIONI ---
const stripeAnimation = keyframes`
  0% { background-position: 0 0; }
  100% { background-position: 2rem 0; }
`;

// --- ICONE ---
import SearchIcon from '@mui/icons-material/Search';
import FilterListOffIcon from '@mui/icons-material/FilterListOff';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import TerminalIcon from '@mui/icons-material/Terminal';
import CloseIcon from '@mui/icons-material/Close';

// --- APPLE DESIGN RULES ---
// All spatial values strictly follow multiples of MUI's 8px grid or defined CSS radii.
const UI_RULES = {
    radius: {
        card: '20px',      // Large elements (Gantt cards)
        inner: '14px',     // Nested elements (Log entries)
        button: '10px',    // Interactive elements
        pill: '12px'       // Status chips
    },
    spacing: {
        pageMargin: { xs: 2, md: 4 }, // 16px mobile, 32px desktop
        cardGap: 2.5,                 // 20px space between cards
        cardPadding: 2.5,             // 20px inside main cards
        logPadding: 2,                // 16px inside log items
        tight: 1                      // 8px basic spacing
    }
};

const SOCKET_URL = API_BASE_URL;
const API_URL = `${API_BASE_URL}/api`;

// ==========================================
// --- UTILS ---
// ==========================================
const formatDateTime = (isoString) => {
    if (!isoString) return '--/-- --:--';
    const date = new Date(isoString);
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const H = String(date.getHours()).padStart(2, '0');
    const M = String(date.getMinutes()).padStart(2, '0');
    return `${d}/${m} ${H}:${M}`;
};

const formatTime = (isoString) => {
    if (!isoString) return '--:--:--';
    return isoString.split(' ')[1]?.split('.')[0] || isoString.split('T')[1]?.split('.')[0];
};

const getDurationMs = (startStr, endStr, status) => {
    const start = new Date(startStr).getTime();
    const end = status === 'IN CORSO' ? Date.now() : new Date(endStr).getTime();
    return Math.max(0, end - start);
};

const formatDuration = (ms) => {
    if (ms < 1000) return `${ms}ms`;
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    const hours = Math.floor((ms / (1000 * 60 * 60)));
    if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
    return `${minutes}m ${seconds}s`;
};

const cleanLogMessage = (rawMsg) => {
    if (!rawMsg) return "";
    return rawMsg.replace(/^(INFO|WARN|ERROR|DEBUG)\s*:\s*\d{2}:\d{2}:\d{2}(\.\d{3})?\s*\[\d+\]\s*/i, '').trim();
};

const analyzeLog = (log) => {
    const msg = log.message || "";
    const clean = cleanLogMessage(msg);
    const mod = log.module || "";

    let type = "INFO";
    let color = "#EBEBF5"; // Apple Secondary Label

    if (msg.includes('Avvio Processo')) { type = "START"; color = "#F2F2F7"; } // Light Grey
    else if (msg.includes('Processo Completato')) { type = "END"; color = "#32D74B"; } // Apple Green
    else if (log.status === 'ERROR' || log.level === 'ERROR') { type = "ERROR"; color = "#FF453A"; } // Apple Red
    else if (msg.includes('Running script')) { type = "SCRIPT"; color = "#BF5AF2"; } // Apple Purple
    else if (msg.includes('Crea file') || msg.includes('File created') || mod.includes('Weaver')) { type = "OUTPUT"; color = "#0A84FF"; } // Apple Blue
    else if (mod.includes('DataMapper') || msg.includes('Value:')) { type = "DATA"; color = "#FF9F0A"; } // Apple Orange

    return { cleanMessage: clean, color, type };
};

// ==========================================
// --- GANTT ITEM ---
// ==========================================
const GanttItem = ({ job, isDetailView = false }) => {
    const [expanded, setExpanded] = useState(isDetailView);
    const [timelineLogs, setTimelineLogs] = useState([]);
    const [loadingDetails, setLoadingDetails] = useState(false);
    const [liveMs, setLiveMs] = useState(0);

    useEffect(() => {
        if (isDetailView) handleExpand(true);
    }, [isDetailView, job.id]);

    useEffect(() => {
        const update = () => setLiveMs(getDurationMs(job.start_time, job.updated_time, job.status));
        update();
        let interval;
        if (job.status === 'IN CORSO') interval = setInterval(update, 1000);
        return () => clearInterval(interval);
    }, [job]);

    const handleExpand = async (forceOpen = false) => {
        if ((forceOpen || !expanded) && timelineLogs.length === 0) {
            setLoadingDetails(true);
            try {
                const res = await axios.get(`${API_URL}/jobs/${job.id}/timeline`);
                setTimelineLogs(res.data.logs || []);
            } catch (e) { console.error(e); }
            setLoadingDetails(false);
        }
        if (!isDetailView) setExpanded(!expanded);
    };

    const handleCancelJob = async (e) => {
        e.stopPropagation();
        if (window.confirm(`Sei sicuro di voler interrompere il tracciamento del processo ${job.filename}?`)) {
            try {
                await axios.post(`${API_URL}/jobs/${job.id}/cancel`);
            } catch (err) {
                console.error("Errore annullamento", err);
                alert("Impossibile annullare il processo.");
            }
        }
    };

    const statusColor = job.status === 'COMPLETATO' ? '#32D74B' : job.status === 'ERRORE' || job.status === 'CANCELLATO' ? '#FF453A' : '#0A84FF';
    const progressPercent = job.status === 'COMPLETATO' ? 100 : Math.max(5, job.progress || 10);

    return (
        <Paper
            elevation={0}
            sx={{
                mb: UI_RULES.spacing.cardGap,
                bgcolor: '#1C1C1E', // Apple System Gray 6 Dark
                borderRadius: UI_RULES.radius.card,
                border: '1px solid rgba(255,255,255,0.05)',
                overflow: 'hidden',
                transition: 'all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
                '&:hover': {
                    borderColor: isDetailView ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)',
                    transform: isDetailView ? 'none' : 'translateY(-2px) scale(1.01)',
                    boxShadow: isDetailView ? 'none' : '0 12px 30px rgba(0,0,0,0.6)'
                }
            }}
        >
            <Box
                onClick={() => !isDetailView && handleExpand()}
                sx={{ p: UI_RULES.spacing.cardPadding, cursor: isDetailView ? 'default' : 'pointer', position: 'relative' }}
            >
                <Box sx={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, bgcolor: statusColor }} />
                <Box sx={{ pl: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                        <Box sx={{ maxWidth: '75%' }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#FFFFFF', fontSize: '1.05rem', lineHeight: 1.2, wordBreak: 'break-word', letterSpacing: '-0.3px', fontFamily: "'-apple-system', 'BlinkMacSystemFont', 'San Francisco', 'Helvetica Neue', sans-serif" }}>
                                {job.filename}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'rgba(235, 235, 245, 0.6)', mt: 0.5, display: 'block', fontWeight: 500 }}>
                                {formatDateTime(job.start_time)}
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip
                                label={job.status}
                                size="small"
                                sx={{
                                    bgcolor: `${statusColor}1A`, color: statusColor, border: 'none',
                                    fontWeight: 700, borderRadius: UI_RULES.radius.pill, fontSize: '0.65rem', height: 26, letterSpacing: '0.2px', px: 1
                                }}
                            />
                            {job.status === 'IN CORSO' && (
                                <IconButton
                                    size="small"
                                    onClick={handleCancelJob}
                                    sx={{ color: '#ef4444', p: 0.5, '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.15)' } }}
                                    title="Interrompi processo"
                                >
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            )}
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Box sx={{ flex: 1, height: 8, bgcolor: '#27272a', borderRadius: 4, overflow: 'hidden' }}>
                            <Box sx={{
                                width: `${progressPercent}%`,
                                height: '100%',
                                bgcolor: statusColor,
                                transition: 'width 0.5s ease',
                                ...(job.status === 'IN CORSO' && {
                                    backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,0.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.15) 75%, transparent 75%, transparent)',
                                    backgroundSize: '1rem 1rem',
                                    animation: `${stripeAnimation} 1s linear infinite`
                                })
                            }} />
                        </Box>
                        <Typography variant="body2" sx={{ color: '#e4e4e7', fontWeight: 600, fontFamily: 'monospace', minWidth: 60, textAlign: 'right', fontSize: '0.85rem' }}>
                            {formatDuration(liveMs)}
                        </Typography>
                    </Box>
                </Box>

                {!isDetailView && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, opacity: 0.5 }}>
                        {expanded ? <KeyboardArrowUpIcon sx={{ color: '#a1a1aa' }} /> : <KeyboardArrowDownIcon sx={{ color: '#a1a1aa' }} />}
                    </Box>
                )}
            </Box>

            <Collapse in={expanded} unmountOnExit>
                <Box sx={{ bgcolor: '#000000', borderTop: '1px solid rgba(255,255,255,0.05)', p: UI_RULES.spacing.cardPadding, boxShadow: 'inset 0 4px 8px rgba(0,0,0,0.5)' }}>
                    <Typography variant="overline" sx={{ color: 'rgba(235, 235, 245, 0.6)', fontWeight: 600, letterSpacing: 1.2, mb: 2, display: 'block', fontSize: '0.7rem' }}>
                        STORICO EVENTI
                    </Typography>

                    <Box sx={{ maxHeight: isDetailView ? 'calc(100vh - 350px)' : '350px', overflowY: 'auto', pr: 1, '&::-webkit-scrollbar': { width: '6px' }, '&::-webkit-scrollbar-thumb': { bgcolor: '#3f3f46', borderRadius: '3px' } }}>
                        {loadingDetails ? <CircularProgress size={24} sx={{ display: 'block', mx: 'auto', color: '#a1a1aa' }} /> : (
                            <Box sx={{ position: 'relative', pl: 0 }}>
                                <Box sx={{ position: 'absolute', left: 81, top: 12, bottom: 20, width: '2px', bgcolor: '#27272a', borderRadius: 1 }} />
                                {timelineLogs.map((log, i) => {
                                    const { cleanMessage, color } = analyzeLog(log);
                                    if (!cleanMessage) return null;
                                    return (
                                        <Box key={i} sx={{ display: 'flex', mb: 2, position: 'relative', alignItems: 'flex-start' }}>
                                            <Typography sx={{ width: 60, minWidth: 60, color: 'rgba(235, 235, 245, 0.6)', fontFamily: 'monospace', fontSize: '0.75rem', pt: 0.7, textAlign: 'right', mr: 2, fontWeight: 500 }}>
                                                {formatTime(log.timestamp)}
                                            </Typography>

                                            {/* Refined Dot indicator */}
                                            <Box sx={{
                                                position: 'relative', zIndex: 2, mx: 0, mt: 0.6,
                                                width: 12, height: 12, borderRadius: '50%',
                                                bgcolor: '#000000',
                                                border: `2px solid ${color}`,
                                                boxShadow: `0 0 10px ${color}50`
                                            }} />

                                            {/* Sleek Log Card */}
                                            <Box sx={{
                                                flex: 1,
                                                bgcolor: '#1C1C1E',
                                                borderRadius: '12px',
                                                p: 1.5,
                                                px: 2,
                                                ml: 3,
                                                mb: 0.5,
                                                border: '1px solid rgba(255,255,255,0.03)',
                                                borderLeft: `3px solid ${color}`,
                                                boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                                                transition: 'transform 0.2s ease, background-color 0.2s',
                                                '&:hover': { bgcolor: '#2C2C2E', transform: 'translateX(2px)' }
                                            }}>
                                                <Typography variant="body2" sx={{
                                                    color: 'rgba(255,255,255,0.92)', fontSize: '0.85rem', lineHeight: 1.5,
                                                    fontFamily: "'-apple-system', 'BlinkMacSystemFont', 'San Francisco', 'Helvetica Neue', sans-serif",
                                                    wordBreak: 'break-word', whiteSpace: 'pre-wrap', fontWeight: 400
                                                }}>
                                                    {cleanMessage}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    )
                                })}
                            </Box>
                        )}
                    </Box>
                </Box>
            </Collapse>
        </Paper>
    );
};

// ==========================================
// --- MAIN PAGE ---
// ==========================================
const LiveMonitorPage = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const [tabValue, setTabValue] = useState(0);
    const [isConnected, setIsConnected] = useState(false);

    const [activeJobs, setActiveJobs] = useState([]);
    const [logsStream, setLogsStream] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [archiveResults, setArchiveResults] = useState([]);
    const [recentJobs, setRecentJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);

    const terminalEndRef = useRef(null);
    const detailViewRef = useRef(null);

    // Auto-scroll terminal
    useEffect(() => {
        terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [logsStream]);

    // Auto-scroll dettaglio su mobile
    useEffect(() => {
        if (isMobile && selectedJob && detailViewRef.current) {
            setTimeout(() => {
                detailViewRef.current.scrollIntoView({ behavior: "smooth" });
            }, 100);
        }
    }, [selectedJob, isMobile]);

    useEffect(() => {
        axios.get(`${API_URL}/jobs/recent`).then(res => setRecentJobs(res.data)).catch(console.error);
    }, []);

    useEffect(() => {
        const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'], withCredentials: true });
        socket.on('connect', () => setIsConnected(true));
        socket.on('disconnect', () => setIsConnected(false));
        socket.on('new_log', (data) => {
            const arr = Array.isArray(data) ? data : [data];
            setLogsStream(prev => [...prev, ...arr].slice(-500));
        });
        socket.on('jobs_update', (jobs) => {
            setActiveJobs(jobs);
            if (!searchQuery) axios.get(`${API_URL}/jobs/recent`).then(res => setRecentJobs(res.data));
        });
        return () => socket.disconnect();
    }, [searchQuery]);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery) { setArchiveResults([]); return; }
        try {
            const res = await axios.get(`${API_URL}/jobs/search?q=${searchQuery}`);
            setArchiveResults(res.data);
        } catch (e) { console.error(e); }
    };

    const displayList = searchQuery ? archiveResults : recentJobs;
    const listTitle = searchQuery ? "RISULTATI RICERCA" : "ULTIMI PROCESSI";

    return (
        <Box sx={{
            bgcolor: '#000000', // Apple True Black
            height: '100vh',
            width: '100%',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            color: '#FFFFFF',
            boxSizing: 'border-box',
            fontFamily: "'-apple-system', 'BlinkMacSystemFont', 'San Francisco', 'Helvetica Neue', sans-serif"
        }}>

            {/* HEADER GLASSMORPHISM (Borderless) */}
            <Paper elevation={0} sx={{
                pt: { xs: 4, md: 5 }, pb: { xs: 2, md: 3 }, px: UI_RULES.spacing.pageMargin,
                backgroundColor: 'transparent',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                flexShrink: 0,
                borderRadius: 0,
                zIndex: 10
            }}>
                <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-1px', color: '#FFFFFF', m: 0 }}>
                    Live Monitor
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>

                    {/* APPLE SEGMENTED CONTROL STYLE BLOCCO */}
                    <Box sx={{ bgcolor: 'rgba(0,0,0,0.5)', p: 0.5, borderRadius: UI_RULES.radius.button, display: 'flex' }}>
                        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}
                            textColor="inherit" indicatorColor="none"
                            sx={{
                                minHeight: 0,
                                '& .MuiTabs-indicator': { display: 'none' },
                                '& .MuiTab-root': {
                                    minHeight: 32, p: '6px 16px', borderRadius: '8px',
                                    color: 'rgba(255,255,255,0.5)', transition: 'all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'
                                },
                                '& .Mui-selected': {
                                    color: '#FFFFFF', bgcolor: '#2C2C2E', boxShadow: '0 2px 8px rgba(0,0,0,0.4)', fontWeight: 600
                                }
                            }}>
                            <Tab label="Live" sx={{ textTransform: 'none', fontSize: { xs: '0.85rem', md: '0.9rem' } }} />
                            <Tab label="Archivio" sx={{ textTransform: 'none', fontSize: { xs: '0.85rem', md: '0.9rem' } }} />
                        </Tabs>
                    </Box>

                    <Chip label={isConnected ? "ON" : "OFF"} size="small" sx={{
                        fontWeight: 'bold', borderRadius: '8px', height: 26, fontSize: '0.7rem', ml: 1,
                        bgcolor: isConnected ? 'rgba(50, 215, 75, 0.2)' : 'rgba(255, 69, 58, 0.2)',
                        color: isConnected ? '#32D74B' : '#FF453A', border: 'none'
                    }} />
                </Box>
            </Paper>

            {/* CONTENUTO */}
            <Box sx={{
                flex: 1,
                overflow: isMobile ? 'auto' : 'hidden',
                position: 'relative',
                width: '100%'
            }}>

                {/* TAB 0: LIVE GANTT */}
                {tabValue === 0 && (
                    <Container maxWidth="lg" sx={{
                        mt: UI_RULES.spacing.pageMargin,
                        height: isMobile ? 'auto' : '100%',
                        overflowY: isMobile ? 'visible' : 'auto',
                        pb: UI_RULES.spacing.pageMargin, px: UI_RULES.spacing.pageMargin,
                        '&::-webkit-scrollbar': { width: '8px' }, '&::-webkit-scrollbar-thumb': { bgcolor: '#27272a', borderRadius: '4px' }
                    }}>
                        {activeJobs.length === 0 ? (
                            <Box sx={{ textAlign: 'center', mt: 10, color: '#71717a' }}>
                                <Typography sx={{ fontSize: '1.2rem', fontWeight: 500 }}>Nessun processo attivo.</Typography>
                            </Box>
                        ) : (
                            <Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 1 }}>
                                    <FilterListOffIcon sx={{ color: '#71717a', fontSize: 18 }} />
                                    <Typography variant="caption" sx={{ color: '#a1a1aa', fontWeight: 500 }}>Processi istantanei (&lt;1s) nascosti.</Typography>
                                </Box>
                                {activeJobs
                                    .filter(j => j.status === 'IN CORSO' || getDurationMs(j.start_time, j.updated_time, j.status) > 1000)
                                    .map(job => <GanttItem key={job.id} job={job} />)
                                }
                            </Box>
                        )}
                    </Container>
                )}

                {/* TAB 1: ARCHIVIO E TERMINALE */}
                {tabValue === 1 && (
                    <Grid container spacing={0} sx={{ height: isMobile ? 'auto' : '100%', width: '100%' }}>

                        {/* LISTA SX */}
                        <Grid size={{ xs: 12, md: 4 }} sx={{
                            height: isMobile ? 'auto' : '100%',
                            maxHeight: isMobile ? '40vh' : 'none',
                            bgcolor: '#000000', // Apple Pure Black background
                            borderRight: { md: '1px solid rgba(255,255,255,0.08)' },
                            zIndex: 1,
                            display: 'flex',
                            flexDirection: 'column'
                        }}>
                            <Box sx={{ p: 2 }}>
                                <form onSubmit={handleSearch}>
                                    <TextField
                                        fullWidth placeholder="Cerca file..." variant="outlined" size="small"
                                        value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                                        sx={{
                                            bgcolor: '#1C1C1E', borderRadius: '10px',
                                            input: { color: '#FFFFFF', padding: '8px 12px' },
                                            '& fieldset': { border: 'none' }, // Apple search fields don't usually have hard borders 
                                        }}
                                        InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon sx={{ color: 'rgba(235, 235, 245, 0.6)' }} /></InputAdornment>) }}
                                    />
                                </form>
                            </Box>

                            <Box sx={{ p: 1.5, bgcolor: '#000000' }}>
                                <Typography variant="caption" sx={{ color: 'rgba(235, 235, 245, 0.6)', fontWeight: 600, pl: 1, letterSpacing: 0.5 }}>
                                    {listTitle}
                                </Typography>
                            </Box>

                            <Box sx={{ flex: 1, overflowY: 'auto', p: 1.5, '&::-webkit-scrollbar': { width: '6px' }, '&::-webkit-scrollbar-thumb': { bgcolor: '#3f3f46', borderRadius: '3px' } }}>
                                {displayList.map(job => (
                                    <Paper
                                        key={job.id}
                                        onClick={() => setSelectedJob(job)}
                                        elevation={0}
                                        sx={{
                                            p: UI_RULES.spacing.logPadding, mb: UI_RULES.spacing.tight, border: 'none', borderRadius: UI_RULES.radius.inner,
                                            bgcolor: selectedJob?.id === job.id ? '#0A84FF22' : '#1C1C1E',
                                            cursor: 'pointer', transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
                                            boxShadow: selectedJob?.id === job.id ? '0 0 0 1px #0A84FF' : 'none',
                                            '&:hover': { bgcolor: selectedJob?.id === job.id ? '#0A84FF33' : '#2C2C2E', transform: 'scale(1.01)' }
                                        }}
                                    >
                                        <Typography variant="body2" sx={{ fontWeight: 600, color: selectedJob?.id === job.id ? '#0A84FF' : '#FFFFFF', mb: 1, wordBreak: 'break-all', letterSpacing: '-0.2px' }}>
                                            {job.filename}
                                        </Typography>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant="caption" sx={{ color: 'rgba(235, 235, 245, 0.6)', fontWeight: 500 }}>
                                                {formatDateTime(job.start_time)}
                                            </Typography>
                                            <Typography variant="caption" sx={{
                                                color: job.status === 'ERRORE' || job.status === 'CANCELLATO' ? '#FF453A' : job.status === 'COMPLETATO' ? '#32D74B' : '#0A84FF',
                                                fontWeight: 700,
                                                letterSpacing: 0.2
                                            }}>{job.status}</Typography>
                                        </Box>
                                    </Paper>
                                ))}
                            </Box>
                        </Grid>

                        {/* DETTAGLIO DX */}
                        <Grid size={{ xs: 12, md: 8 }} ref={detailViewRef} sx={{
                            height: isMobile ? '60vh' : '100%',
                            minHeight: isMobile ? '400px' : 'auto',
                            bgcolor: '#000000',
                            display: 'flex',
                            flexDirection: 'column'
                        }}>
                            {selectedJob ? (
                                <Fade in={true} key={selectedJob.id}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                                        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, backgroundColor: 'rgba(28, 28, 30, 0.65)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.08)', zIndex: 2 }}>
                                            <Button
                                                startIcon={<ArrowBackIcon />}
                                                onClick={() => setSelectedJob(null)}
                                                sx={{ color: '#0A84FF', textTransform: 'none', border: 'none', '&:hover': { bgcolor: 'rgba(10, 132, 255, 0.1)', border: 'none' } }}
                                                variant="outlined" size="medium"
                                            >
                                                Indietro
                                            </Button>
                                            <Typography variant="subtitle1" sx={{ color: '#FFFFFF', fontWeight: 600, letterSpacing: '-0.3px' }}>Dettaglio Processo</Typography>
                                        </Box>
                                        <Box sx={{ p: UI_RULES.spacing.pageMargin, flex: 1, overflowY: 'auto', '&::-webkit-scrollbar': { width: '8px' }, '&::-webkit-scrollbar-thumb': { bgcolor: '#3f3f46', borderRadius: '4px' } }}>
                                            <GanttItem job={selectedJob} isDetailView={true} />
                                        </Box>
                                    </Box>
                                </Fade>
                            ) : (
                                <Fade in={true} key="terminal">
                                    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                                        <Box sx={{ p: 2, backgroundColor: 'rgba(28, 28, 30, 0.65)', backdropFilter: 'blur(20px)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', zIndex: 2 }}>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1.5, color: '#FFFFFF', letterSpacing: '-0.1px' }}>
                                                <TerminalIcon sx={{ color: '#32D74B' }} /> TERMINALE LIVE
                                            </Typography>
                                        </Box>

                                        <Box sx={{ flex: 1, overflowY: 'auto', p: 0, bgcolor: '#000000', '&::-webkit-scrollbar': { width: '6px' }, '&::-webkit-scrollbar-thumb': { bgcolor: '#38383A', borderRadius: '3px' } }}>
                                            <TableContainer sx={{ '&::-webkit-scrollbar': { width: '6px', height: '6px' }, '&::-webkit-scrollbar-thumb': { bgcolor: '#38383A', borderRadius: '3px' } }}>
                                                <Table size="small" stickyHeader>
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell sx={{ backgroundColor: '#1C1C1E', color: 'rgba(235, 235, 245, 0.6)', width: { xs: 50, md: 90 }, borderBottom: '1px solid rgba(255,255,255,0.05)', p: 1.5, fontWeight: 600 }}>Time</TableCell>
                                                            <TableCell sx={{ backgroundColor: '#1C1C1E', color: 'rgba(235, 235, 245, 0.6)', borderBottom: '1px solid rgba(255,255,255,0.05)', p: 1.5, fontWeight: 600 }}>Output Log</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {logsStream.map((log, i) => (
                                                            <TableRow key={i} sx={{ '&:hover': { bgcolor: '#1C1C1E' } }}>
                                                                <TableCell sx={{ color: 'rgba(235, 235, 245, 0.6)', fontFamily: 'monospace', fontSize: { xs: '0.7rem', md: '0.8rem' }, borderBottom: '1px solid rgba(255,255,255,0.05)', verticalAlign: 'top', p: 1.5 }}>
                                                                    {formatTime(log.timestamp)}
                                                                </TableCell>
                                                                <TableCell sx={{
                                                                    color: log.status === 'ERROR' ? '#FF453A' : '#FFFFFF',
                                                                    fontFamily: 'monospace',
                                                                    fontSize: { xs: '0.75rem', md: '0.85rem' },
                                                                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                                                                    wordBreak: 'break-word',
                                                                    whiteSpace: 'pre-wrap',
                                                                    p: 1.5,
                                                                    lineHeight: 1.6
                                                                }}>
                                                                    {log.module && <span style={{ color: '#0A84FF', marginRight: '8px', fontWeight: 600 }}>[{log.module}]</span>}
                                                                    {log.message}
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                        <TableRow key="auto-scroll-row">
                                                            <TableCell colSpan={2} sx={{ p: 0, border: 0 }}>
                                                                <div ref={terminalEndRef} />
                                                            </TableCell>
                                                        </TableRow>
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </Box>
                                    </Box>
                                </Fade>
                            )}
                        </Grid>
                    </Grid>
                )}
            </Box>
        </Box>
    );
};

export default LiveMonitorPage;