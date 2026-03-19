// src/theme/theme.js
import { createTheme } from '@mui/material/styles';

const BORDER_DARK = 'rgba(255, 255, 255, 0.15)';
const BORDER_HIGHLIGHT = 'rgba(255, 255, 255, 0.3)';

const liquidGlassStyle = {
  backgroundColor: 'rgba(30, 30, 32, 0.75)',
  backdropFilter: 'blur(30px) saturate(120%)',
  border: `1px solid ${BORDER_DARK}`,
  borderRadius: '24px',
  boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.3)',
  backgroundImage: 'none',
};

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#0A84FF' },
    secondary: { main: '#30D158' },
    error: { main: '#FF453A' },
    success: { main: '#30D158' },
    info: { main: '#BF5AF2' },
    warning: { main: '#FF9F0A' },
    background: {
      default: '#000000', 
      paper: 'transparent',
    },
    text: {
      primary: '#FAFAFA',
      secondary: 'rgba(255, 255, 255, 0.7)',
    },
    divider: BORDER_DARK,
  },
  typography: {
    fontFamily: '"SF Pro Display", "Montserrat", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
  },
  components: {
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiPaper: { styleOverrides: { root: liquidGlassStyle } },
    MuiDrawer: { styleOverrides: { paper: { ...liquidGlassStyle } } },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: '12px', textTransform: 'none', fontWeight: 600, transition: 'transform 0.2s ease, background-color 0.3s ease, border-color 0.3s ease', '&:hover': { transform: 'scale(1.03)' } },
        containedPrimary: { border: '1px solid rgba(10, 132, 255, 0.5)', backgroundColor: 'rgba(10, 132, 255, 0.2)', backdropFilter: 'blur(8px)', color: '#E0EFFF', '&:hover': { backgroundColor: 'rgba(10, 132, 255, 0.4)', borderColor: 'rgba(10, 132, 255, 0.8)'} },
        containedSecondary: { border: '1px solid rgba(48, 209, 88, 0.5)', backgroundColor: 'rgba(48, 209, 88, 0.2)', backdropFilter: 'blur(8px)', color: '#D8FFE3', '&:hover': { backgroundColor: 'rgba(48, 209, 88, 0.4)', borderColor: 'rgba(48, 209, 88, 0.8)'} },
        containedError: { border: '1px solid rgba(255, 69, 58, 0.5)', backgroundColor: 'rgba(255, 69, 58, 0.2)', backdropFilter: 'blur(8px)', color: '#FFD6D3', '&:hover': { backgroundColor: 'rgba(255, 69, 58, 0.4)', borderColor: 'rgba(255, 69, 58, 0.8)'} },
        outlined: { border: `1px solid ${BORDER_DARK}`, backgroundColor: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(8px)', color: 'text.primary', '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.15)', borderColor: BORDER_HIGHLIGHT} },
      }
    },
    MuiListItemButton: { styleOverrides: { root: { borderRadius: '12px', '&.Mui-selected': { backgroundColor: 'rgba(10, 132, 255, 0.2)', border: `1px solid ${'rgba(10, 132, 255, 0.5)'}`, '&:hover': { backgroundColor: 'rgba(10, 132, 255, 0.3)'} } } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme: t }) => ({ borderRadius: '16px', backgroundColor: 'rgba(255, 255, 255, 0.07)', transition: t.transitions.create(['border-color', 'box-shadow']), '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255, 255, 255, 0.4)' }, '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: t.palette.primary.main, borderWidth: '1px' } }),
        notchedOutline: { borderColor: 'rgba(255, 255, 255, 0.2)' },
      }
    },
    MuiPickersPopper: { styleOverrides: { paper: { ...liquidGlassStyle, backgroundImage: 'none' } } },
    MuiTableCell: {
      styleOverrides: {
          head: { backgroundColor: '#1E1E1F', borderBottom: `1px solid ${'rgba(255, 255, 255, 0.2)'}` },
          body: { borderBottom: 'none' },
          footer: { backgroundColor: '#161618', borderTop: `1px solid ${BORDER_DARK}` }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          backdropFilter: 'blur(10px)',
          borderRadius: '8px',
          fontWeight: 'bold',
          fontSize: '0.7rem',
          height: '24px',
          border: '1px solid transparent', // Bordo di base trasparente
        },
        filledSuccess: { 
          backgroundColor: 'rgba(48, 209, 88, 0.25)', 
          color: '#30D158',
          borderColor: 'rgba(48, 209, 88, 0.5)'
        },
        filledError: { 
          backgroundColor: 'rgba(255, 69, 58, 0.25)', 
          color: '#FF8A82',
          borderColor: 'rgba(255, 69, 58, 0.5)'
        },
        filledPrimary: { backgroundColor: 'rgba(10, 132, 255, 0.2)', color: '#55ADFF'},
        filledInfo: { backgroundColor: 'rgba(191, 90, 242, 0.2)', color: '#DAB3FF'},
        filledWarning: { backgroundColor: 'rgba(255, 159, 10, 0.2)', color: '#FFC759'},
      }
    },
  },
});