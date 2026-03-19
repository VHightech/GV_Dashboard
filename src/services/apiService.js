// src/services/apiService.js
import axios from 'axios';
import { API_BASE_URL } from '../config';

// ... (eventuali altre funzioni API che hai)

export const analyzeTender = (file) => {
  const formData = new FormData();
  formData.append('file', file); // 'file' deve corrispondere a upload.single('file') nel backend

  return axios.post(`${API_BASE_URL}/api/ai/analyze-tender`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};