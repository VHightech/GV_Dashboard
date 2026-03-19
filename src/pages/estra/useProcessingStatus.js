// src/pages/estra/useProcessingStatus.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';

// Client per il nostro backend
const apiClient = axios.create({
    baseURL: API_BASE_URL,
});

export const useProcessingStatus = () => {
    const [status, setStatus] = useState({
        loading: true,
        error: null,
        nextPostalizationDate: null,
        categories: {},
    });

    const fetchStatus = async () => {
        try {
            const response = await apiClient.get('/api/processing-status');
            setStatus({
                loading: false,
                error: null,
                ...response.data,
            });
        } catch (error) {
            console.error("Errore nel recuperare lo stato di elaborazione:", error);
            setStatus({
                loading: false,
                error: error.response?.data?.error || "Impossibile comunicare con il backend.",
                nextPostalizationDate: null,
                categories: {},
            });
        }
    };

    useEffect(() => {
        fetchStatus();
    }, []);

    // Esponiamo anche una funzione per fare il refresh manuale
    return { ...status, refresh: fetchStatus };
};