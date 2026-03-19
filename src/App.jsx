// src/App.jsx
import MainLayout from './components/layout/MainLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import OlMonitorPage from './pages/OlMonitorPage.jsx';
import EstraProcessingPage from './pages/EstraProcessingPage.jsx';
import LiveMonitorPage from './pages/LiveMonitorPage.jsx';
import ExcavatorPage from './pages/ExcavatorPage.jsx';
import { Routes, Route } from 'react-router-dom';

function App() {
  return (
    <MainLayout>
      <Routes>
        {/* Dashboard Principale */}
        <Route path="/" element={<DashboardPage />} />

        {/* Vecchio Monitor (Stato servizi) */}
        <Route path="/monitor" element={<OlMonitorPage />} />

        {/* Nuovo Monitor (Log Real-time Socket.io) */}
        <Route path="/live-monitor" element={<LiveMonitorPage />} />

        {/* Pagina Estra */}
        <Route path="/estra" element={<EstraProcessingPage />} />

        {/* Nuovo Strumento PDF */}
        <Route path="/excavator" element={<ExcavatorPage />} />
      </Routes>
    </MainLayout>
  );
}

export default App;