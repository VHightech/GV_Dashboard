// src/components/TenderUploader.jsx
import React, { useState } from 'react';
import { analyzeTender } from '../services/apiService';
import { Button, Input, Box, Typography } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

// Aggiungiamo onLoading e onError alle props
function TenderUploader({ onAnalysisComplete, onLoading, onError }) {
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      onError('Per favore, seleziona un file.');
      return;
    }

    onLoading(true);
    onError('');

    try {
      const response = await analyzeTender(selectedFile);
      onAnalysisComplete(response.data.analysis.criteria);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Errore durante l\'analisi. Riprova.';
      onError(errorMessage);
      console.error(err);
    } finally {
      onLoading(false);
    }
  };

  return (
    <Box sx={{ border: '2px dashed grey', p: 3, borderRadius: 2, textAlign: 'center' }}>
      <CloudUploadIcon sx={{ fontSize: 48, color: 'primary.main' }}/>
      <Typography sx={{ my: 2 }}>
        {selectedFile ? `File selezionato: ${selectedFile.name}` : 'Trascina qui il file o clicca per selezionarlo'}
      </Typography>
      <Button
        component="label"
        variant="contained"
      >
        Seleziona File
        <input type="file" hidden onChange={handleFileChange} accept=".docx,.pdf" />
      </Button>
      {selectedFile && (
        <Button onClick={handleUpload} variant="contained" color="success" sx={{ ml: 2 }}>
          Analizza
        </Button>
      )}
    </Box>
  );
}

export default TenderUploader;