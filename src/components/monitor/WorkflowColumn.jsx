// src/components/monitor/WorkflowColumn.jsx
import { Paper, Typography, Box, Chip } from '@mui/material';
import { AnimatePresence } from 'framer-motion';
import JobCard from './JobCard';

const WorkflowColumn = ({ title, jobs = [], isOnline }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        height: '100%',               // keep the column full-height
        overflow: 'hidden',           // prevent the header from scrolling
      }}
    >
      {/* ---------- HEADER ---------- */}
      <Box
        sx={{
          py: 1,
          px: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography variant="subtitle1" sx={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.3px', color: '#FFFFFF' }}>
          {title}
        </Typography>
        <Chip
          label={isOnline ? 'ON' : 'OFF'}
          size="small"
          sx={{
            fontWeight: 700,
            fontSize: '0.65rem',
            height: 24,
            px: 0.5,
            bgcolor: isOnline ? 'rgba(50, 215, 75, 0.15)' : 'rgba(255, 69, 58, 0.15)',
            color: isOnline ? '#32D74B' : '#FF453A',
            border: 'none'
          }}
        />
      </Box>

      {/* ---------- CARD LIST (scrollable) ---------- */}
      <Box
        sx={{
          flexGrow: 1,                     // take remaining height
          p: 1,
          backgroundColor: 'transparent',
          border: 'none',
          borderRadius: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
          overflowY: 'auto',               // scroll only when needed
          minHeight: 0,                    // allow shrinking when empty
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#3f3f46',
            borderRadius: '3px',
          },
        }}
      >
        <AnimatePresence mode="popLayout">
          {jobs.length > 0 ? (
            jobs.map((process) => (
              <JobCard key={process.id} process={process} />
            ))
          ) : (
            /* ---------- PLACEHOLDER (shrink-to-fit) ---------- */
            <Box
              sx={{
                alignSelf: 'flex-start',          // ← important
                p: 1.5,
                backgroundColor: '#1C1C1E',
                border: '1px dashed',
                borderColor: isOnline
                  ? 'rgba(255,255,255,0.1)'
                  : 'rgba(255, 69, 58, 0.5)', // Apple Red
                borderRadius: '12px',
                width: 'fit-content',
                mx: 'auto',                       // centre horizontally
              }}
            >
              <Typography
                variant="caption"
                color={isOnline ? 'text.secondary' : 'error'}
                sx={{ fontSize: '0.7rem' }}
              >
                {isOnline ? 'In Attesa' : 'OFFLINE'}
              </Typography>
            </Box>
          )}
        </AnimatePresence>
      </Box>
    </Box>
  );
};

export default WorkflowColumn;