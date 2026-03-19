// src/hooks/useEnhancedData.js
import { useState, useEffect, useMemo, useCallback } from 'react';
import { fetchData } from '../api/dataService';
import { startOfDay, endOfDay, subDays } from 'date-fns';
import { parseAmbiguousDateString } from '../utils/dateParser'; // <-- IMPORTA IL NUOVO PARSER

export const useEnhancedData = () => {
    const [originalRows, setOriginalRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dateRange, setDateRange] = useState([subDays(new Date(), 5), new Date()]);
    const [selectedClients, setSelectedClients] = useState([]);
    const [selectedProjects, setSelectedProjects] = useState([]);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const data = await fetchData();
            if (!Array.isArray(data)) {
                throw new Error("Dati non validi.");
            }
            const sanitizedData = data.filter(Boolean).map((item, index) => ({
                id: index,
                ...item,
                Data: parseAmbiguousDateString(item.Data) // <-- USA IL PARSER QUI
            }));
            setOriginalRows(sanitizedData);
        } catch (err) {
            console.error("Errore caricamento dati:", err);
            setError('Errore di connessione o formato dati non valido.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const data = await fetchData();
                if (!Array.isArray(data)) { throw new Error("Dati non validi."); }
                const sanitizedData = data.filter(Boolean).map((item, index) => ({ 
                    id: index, 
                    ...item, 
                    Data: parseAmbiguousDateString(item.Data) 
                }));

                setOriginalRows(sanitizedData);
            } catch (err) {
                console.error("Errore caricamento dati:", err);
                setError('Errore di connessione o formato dati non valido.');
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [loadData]);

    const filteredRows = useMemo(() => {
        return originalRows.filter(row => {
            const [startDate, endDate] = dateRange;
            if (startDate && (!row.Data || row.Data < startOfDay(startDate))) return false;
            if (endDate && (!row.Data || row.Data > endOfDay(endDate))) return false;
            if (selectedClients.length > 0 && !selectedClients.includes(row.Cliente)) return false;
            if (selectedProjects.length > 0 && !selectedProjects.includes(row.Progetto)) return false;
            return true;
        });
    }, [originalRows, dateRange, selectedClients, selectedProjects]);
    
    const filterOptions = useMemo(() => {
        let clientRows = originalRows;
        let projectRows = originalRows;
        if (selectedProjects.length > 0) {
            clientRows = clientRows.filter(row => selectedProjects.includes(row.Progetto));
        }
        const availableClients = [...new Set(clientRows.map(row => row.Cliente).filter(Boolean))].sort();
        if (selectedClients.length > 0) {
            projectRows = projectRows.filter(row => selectedClients.includes(row.Cliente));
        }
        const availableProjects = [...new Set(projectRows.map(row => row.Progetto).filter(Boolean))].sort();
        return { clients: availableClients, projects: availableProjects };
    }, [originalRows, selectedClients, selectedProjects]);
    
    const setters = { setDateRange, setSelectedClients, setSelectedProjects };

    useEffect(() => {
        if (selectedProjects.length > 0) {
            const validSelectedProjects = selectedProjects.filter(p => filterOptions.projects.includes(p));
            if (validSelectedProjects.length !== selectedProjects.length) {
                setters.setSelectedProjects(validSelectedProjects);
            }
        }
    }, [filterOptions.projects, selectedProjects, setters]);

    useEffect(() => {
        if (selectedClients.length > 0) {
            const validSelectedClients = selectedClients.filter(c => filterOptions.clients.includes(c));
            if (validSelectedClients.length !== selectedClients.length) {
                setters.setSelectedClients(validSelectedClients);
            }
        }
    }, [filterOptions.clients, selectedClients, setters]);

    const analytics = useMemo(() => {
        const totalBuste = filteredRows.reduce((acc, row) => acc + (Number(row.Buste) || 0), 0);
        return { totalBuste };
    }, [filteredRows]);
    
    return {
        loading, error, filteredRows, analytics, filterOptions,
        filters: { dateRange, selectedClients, selectedProjects },
        setters, refreshData: loadData, 
    };
};