import { Typography, Box } from '@mui/material';
import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';
import DoneAllIcon from '@mui/icons-material/DoneAll';

const AnimatedStatBlock = ({ title, value }) => {
    const spring = useSpring(value, { mass: 0.8, stiffness: 75, damping: 15 });
    const displayValue = useTransform(spring, (current) => Math.round(current).toLocaleString('it-IT'));

    useEffect(() => {
        spring.set(value);
    }, [spring, value]);

    return (
        <Box sx={{ minWidth: '180px', textAlign: 'center' }}>
            <Typography variant="overline" color="text.secondary">
                {title}
            </Typography>
            
            {value > 0 ? (
                <Typography component={motion.h4} variant="h4" sx={{ fontWeight: 'bold' }}>
                    {displayValue}
                </Typography>
            ) : (
                <Box sx={{ color: 'success.main', mt: 1 }}>
                    <DoneAllIcon sx={{ fontSize: '2.5rem' }} />
                </Box>
            )}
        </Box>
    );
};

export default AnimatedStatBlock;