import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import NoteList from './pages/NoteList';
import NoteDetail from './pages/NoteDetail';
import SearchPage from './pages/SearchPage';
import GraphPage from './pages/GraphPage';
import IntegrationsPage from './pages/IntegrationsPage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-dark-950">
        <Sidebar />
        <main className="flex-1 ml-64">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/notes" element={<NoteList />} />
            <Route path="/notes/:id" element={<NoteDetail />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/graph" element={<GraphPage />} />
            <Route path="/integrations" element={<IntegrationsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
