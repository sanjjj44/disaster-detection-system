import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DisasterEvents from './pages/DisasterEvents';
import NewEvent from './pages/NewEvent';
import UnifiedWorkflow from './pages/UnifiedWorkflow';
import Analysis from './pages/Analysis';
import Infrastructure from './pages/Infrastructure';
import Alerts from './pages/Alerts';
import Reports from './pages/Reports';
import Logs from './pages/Logs';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Protected Routes inside MainLayout */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="events" element={<DisasterEvents />} />
          <Route path="events/new" element={<NewEvent />} />
          <Route path="upload" element={<UnifiedWorkflow />} />
          <Route path="analysis" element={<Analysis />} />
          <Route path="infrastructure" element={<Infrastructure />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="reports" element={<Reports />} />
          <Route path="logs" element={<Logs />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
