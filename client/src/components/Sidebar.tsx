import { Link, useLocation } from 'react-router-dom';
import { Brain, LayoutDashboard, FileText, Search, Network, Plug } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getNotes, getTags } from '../services/api';

export default function Sidebar() {
  const location = useLocation();
  const [noteCount, setNoteCount] = useState(0);
  const [tagCount, setTagCount] = useState(0);

  useEffect(() => {
    async function loadStats() {
      try {
        const [notes, tags] = await Promise.all([getNotes(), getTags()]);
        setNoteCount(notes.length);
        setTagCount(tags.length);
      } catch (error) {
        console.error('Failed to load stats:', error);
      }
    }
    loadStats();
  }, []);

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/notes', label: 'Notes', icon: FileText },
    { path: '/search', label: 'Search', icon: Search },
    { path: '/graph', label: 'Knowledge Graph', icon: Network },
    { path: '/integrations', label: 'Integrations', icon: Plug },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 glass border-r border-dark-700 p-6 flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center glow">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-xl font-bold text-dark-50">KnowledgeHub</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path ||
            (item.path === '/notes' && location.pathname.startsWith('/notes/'));
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                  : 'text-dark-300 hover:bg-dark-800/50 hover:text-dark-100'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Stats */}
      <div className="mt-auto pt-6 border-t border-dark-700 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-dark-400">Total Notes</span>
          <span className="font-semibold text-dark-100">{noteCount}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-dark-400">Total Tags</span>
          <span className="font-semibold text-dark-100">{tagCount}</span>
        </div>
      </div>
    </aside>
  );
}
