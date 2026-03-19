// src/components/layout/MainLayout.jsx
import { Box } from '@mui/material';
import Sidebar from './Sidebar';

const MainLayout = ({ children }) => {
  return (
    <Box sx={{
      display: 'flex',
      minHeight: '100vh',
      boxSizing: 'border-box',
      bgcolor: '#000000', // Sfondo nero assoluto dietro ai pannelli
      alignItems: 'stretch' // La sidebar occupa tutta l'altezza
    }}>
      <Sidebar />
      <Box component="main" sx={{ flexGrow: 1, height: '100vh', overflow: 'hidden' }}>
        {children}
      </Box>
    </Box>
  );
};

export default MainLayout;