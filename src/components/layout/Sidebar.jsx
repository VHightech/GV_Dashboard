// src/components/layout/Sidebar.jsx
import { useState } from 'react';
import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Box, Typography } from '@mui/material';
import { NavLink, useLocation } from 'react-router-dom';

// Icone
import DashboardIcon from '@mui/icons-material/Dashboard';
import DnsIcon from '@mui/icons-material/Dns';
import SendToMobileIcon from '@mui/icons-material/SendToMobile';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import AutoAwesomeMosaicIcon from '@mui/icons-material/AutoAwesomeMosaic';
import PlagiarismIcon from '@mui/icons-material/Plagiarism';

const collapsedWidth = 80;
const expandedWidth = 240;

const menuItems = [
    { text: 'Report', icon: <DashboardIcon />, path: '/' },
    { text: 'OL Monitor', icon: <DnsIcon />, path: '/monitor' },
    { text: 'Live Monitor', icon: <PrecisionManufacturingIcon />, path: '/live-monitor' },
    { text: 'Estra', icon: <SendToMobileIcon />, path: '/estra' },
    { text: 'Ricerca PDF', icon: <PlagiarismIcon />, path: '/excavator' },
];

const Sidebar = () => {
    const location = useLocation();
    const [isHovered, setIsHovered] = useState(false);

    return (
        <Drawer
            variant="permanent"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            sx={{
                width: isHovered ? expandedWidth : collapsedWidth,
                flexShrink: 0,
                transition: 'width 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)', // Più morbida stile Apple
                '& .MuiDrawer-paper': {
                    width: isHovered ? expandedWidth : collapsedWidth,
                    boxSizing: 'border-box',
                    position: 'relative',
                    overflowX: 'hidden',
                    transition: 'width 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)',

                    // --- APPLE STYLE GLASSMORPHISM ---
                    backgroundColor: 'rgba(28, 28, 30, 0.65)', // Sfondo scuro semi-trasparente Apple Dark
                    backdropFilter: 'blur(20px) saturate(180%)', // Effetto vetro intenso
                    WebkitBackdropFilter: 'blur(20px) saturate(180%)', // Safari support
                    borderRight: 'none !important', // Rimosso bordo come richiesto (forced override)
                    border: 'none',
                    color: '#ffffff',

                    boxShadow: isHovered ? '8px 0 30px rgba(0,0,0,0.4)' : 'none',
                    zIndex: 1200
                },
                '& .MuiDrawer-root': { borderRight: 'none !important' },
            }}
        >
            <Box sx={{ height: '40px' }} /> {/* Spacing top rimosso logo */}

            <List sx={{ px: isHovered ? 2 : 1.5, transition: 'padding 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)' }}>
                {menuItems.map((item) => (
                    <ListItem key={item.text} disablePadding sx={{ mb: 1.5 }}>
                        <ListItemButton
                            component={NavLink}
                            to={item.path}
                            selected={location.pathname === item.path}
                            sx={{
                                borderRadius: '14px', // Raggio arrotondato in stile iOS
                                minHeight: 46,
                                justifyContent: isHovered ? 'flex-start' : 'center',
                                px: isHovered ? 2 : 'auto',
                                color: 'rgba(235, 235, 245, 0.6)', // Grigio Apple
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                    backgroundColor: 'rgba(255, 255, 255, 0.08)', // Hover morbido
                                    color: '#ffffff'
                                },
                                '&.active': {
                                    backgroundColor: '#0A84FF', // Apple Blue
                                    color: '#ffffff',
                                    boxShadow: '0 4px 14px rgba(10, 132, 255, 0.35)', // Ombra più vivida
                                    '& .MuiListItemIcon-root': {
                                        color: '#ffffff',
                                    }
                                }
                            }}
                        >
                            <ListItemIcon sx={{
                                minWidth: 0,
                                mr: isHovered ? 2.5 : 'auto',
                                justifyContent: 'center',
                                color: 'inherit',
                                transition: 'margin 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)'
                            }}>
                                {item.icon}
                            </ListItemIcon>

                            <ListItemText
                                primary={item.text}
                                sx={{
                                    opacity: isHovered ? 1 : 0,
                                    transition: 'opacity 0.3s',
                                    m: 0,
                                    whiteSpace: 'nowrap'
                                }}
                                primaryTypographyProps={{
                                    fontSize: '0.95rem',
                                    fontWeight: 500,
                                    letterSpacing: '-0.2px',
                                    fontFamily: "'-apple-system', 'BlinkMacSystemFont', 'San Francisco', 'Helvetica Neue', sans-serif"
                                }}
                            />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
        </Drawer>
    );
};

export default Sidebar;