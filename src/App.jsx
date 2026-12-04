import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import HostDashboard from './pages/HostDashboard';
import ProjectorView from './pages/ProjectorView';
import ParticipantView from './pages/ParticipantView';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster 
        position="top-right" 
        toastOptions={{ 
          style: { 
            background: '#1a1a24', 
            color: '#fff' 
          } 
        }} 
      />
      <Routes>
        <Route path="/admin" element={<HostDashboard />} />
        <Route path="/display" element={<ProjectorView />} />
        <Route path="/play/:token" element={<ParticipantView />} />
        <Route path="/" element={<Navigate to="/display" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
