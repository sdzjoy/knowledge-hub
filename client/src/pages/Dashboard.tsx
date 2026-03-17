import { useEffect, useState } from 'react';
import { Plus, FileText, Tag as TagIcon, TrendingUp, Sparkles } from 'lucide-react';
import { getNotes, getTags } from '../services/api';
import type { Note, Tag } from '../types';
import NoteCard from '../components/NoteCard';
import TagBadge from '../components/TagBadge';
import CreateNoteModal from '../components/CreateNoteModal';
import { subDays } from 'date-fns';

export default function Dashboard() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [notesData, tagsData] = await Promise.all([getNotes(), getTags()]);
      setNotes(notesData);
      setTags(tagsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const recentNotes = notes
    .filter((note) => !note.is_archived)
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 5);

  const recentCount = notes.filter(
    (note) => new Date(note.created_at) > subDays(new Date(), 7)
  ).length;

  const aiProcessedCount = notes.filter((note) => note.summary).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-dark-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-dark-50 mb-2">Dashboard</h1>
          <p className="text-dark-400">Welcome back to your knowledge hub</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium px-4 py-2 rounded-lg transition-colors glow"
        >
          <Plus className="w-5 h-5" />
          New Note
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="glass border border-dark-700 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-dark-50">{notes.length}</p>
              <p className="text-sm text-dark-400">Total Notes</p>
            </div>
          </div>
        </div>

        <div className="glass border border-dark-700 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <TagIcon className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-dark-50">{tags.length}</p>
              <p className="text-sm text-dark-400">Total Tags</p>
            </div>
          </div>
        </div>

        <div className="glass border border-dark-700 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-dark-50">{recentCount}</p>
              <p className="text-sm text-dark-400">Recent (7 days)</p>
            </div>
          </div>
        </div>

        <div className="glass border border-dark-700 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-dark-50">{aiProcessedCount}</p>
              <p className="text-sm text-dark-400">AI Processed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Notes and Tags */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Notes */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold text-dark-50 mb-4">Recent Notes</h2>
          {recentNotes.length === 0 ? (
            <div className="glass border border-dark-700 rounded-xl p-8 text-center">
              <FileText className="w-12 h-12 text-dark-600 mx-auto mb-3" />
              <p className="text-dark-400">No notes yet. Create your first note!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentNotes.map((note) => (
                <NoteCard key={note.id} note={note} onDelete={async (id) => {
                  await loadData();
                }} />
              ))}
            </div>
          )}
        </div>

        {/* Tag Cloud */}
        <div>
          <h2 className="text-xl font-bold text-dark-50 mb-4">Tags</h2>
          <div className="glass border border-dark-700 rounded-xl p-5">
            {tags.length === 0 ? (
              <div className="text-center py-8">
                <TagIcon className="w-12 h-12 text-dark-600 mx-auto mb-3" />
                <p className="text-dark-400 text-sm">No tags yet</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <div key={tag.id} className="relative">
                    <TagBadge tag={tag} />
                    {tag.note_count !== undefined && tag.note_count > 0 && (
                      <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-primary-500 text-white text-xs flex items-center justify-center font-bold">
                        {tag.note_count}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Note Modal */}
      {showCreateModal && (
        <CreateNoteModal
          onClose={() => setShowCreateModal(false)}
          onCreate={() => {
            loadData();
          }}
        />
      )}
    </div>
  );
}
