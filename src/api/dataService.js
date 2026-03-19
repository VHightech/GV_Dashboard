// src/api/dataService.js
import axios from 'axios';
import { API_BASE_URL } from '../config';

const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

export const fetchData = async () => {
  try {
    const response = await apiClient.get('/data');
    return response.data;
  } catch (error) {
    console.error("Errore nel caricamento dei dati:", error);
    throw error;
  }
};