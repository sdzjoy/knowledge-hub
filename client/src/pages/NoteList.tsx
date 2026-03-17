import { useEffect, useState } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import { getNotes, getTags, deleteNote } from '../services/api';
import type { Note, Tag } from '../types';
import NoteCard from '../components/NoteCard';
import CreateNoteModal from '../components/CreateNoteModal';

export default function NoteList() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [selectedSource, setSelectedSource] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterNotes();
  }, [notes, searchQuery, selectedTag, selectedSource]);

  const loadData = async () => {
    try {
      const [notesData, tagsData] = await Promise.all([getNotes(), getTags()]);
      setNotes(notesData.filter((note) => !note.is_archived));
      setTags(tagsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterNotes = () => {
    let result = [...notes];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (note) =>
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query)
      );
    }

    // Tag filter
    if (selectedTag) {
      result = result.filter((note) =>
        note.tags.some((tag) => tag.name === selectedTag)
      );
    }

    // Source filter
    if (selectedSource) {
      result = result.filter((note) => note.source === selectedSource);
    }

    setFilteredNotes(result);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNote(id);
      await loadData();
    } catch (error) {
      console.error('Failed to delete note:', error);
      alert('Failed to delete note');
    }
  };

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
          <h1 className="text-3xl font-bold text-dark-50 mb-2">All Notes</h1>
          <p className="text-dark-400">
            {filteredNotes.length} of {notes.length} notes
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium px-4 py-2 rounded-lg transition-colors glow"
        >
          <Plus className="w-5 h-5" />
          New Note
        </button>
      </div>

      {/* Filters */}
      <div className="glass border border-dark-700 rounded-xl p-5 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-dark-800 border border-dark-600 rounded-lg pl-10 pr-4 py-2 text-dark-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Tag Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full bg-dark-800 border border-dark-600 rounded-lg pl-10 pr-4 py-2 text-dark-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none"
            >
              <option value="">All Tags</option>
              {tags.map((tag) => (
                <option key={tag.id} value={tag.name}>
                  {tag.name}
                </option>
              ))}
            </select>
          </div>

          {/* Source Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
            <select
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
              className="w-full bg-dark-800 border border-dark-600 rounded-lg pl-10 pr-4 py-2 text-dark-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none"
            >
              <option value="">All Sources</option>
              <option value="manual">Manual</option>
              <option value="notion">Notion</option>
              <option value="github">GitHub</option>
              <option value="wechat">WeChat</option>
            </select>
          </div>
        </div>

        {/* Active Filters */}
        {(searchQuery || selectedTag || selectedSource) && (
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-dark-700">
            <span className="text-sm text-dark-400">Active filters:</span>
            {searchQuery && (
              <span className="px-2 py-1 bg-primary-500/20 text-primary-400 rounded text-xs">
                Search: {searchQuery}
              </span>
            )}
            {selectedTag && (
              <span className="px-2 py-1 bg-primary-500/20 text-primary-400 rounded text-xs">
                Tag: {selectedTag}
              </span>
            )}
            {selectedSource && (
              <span className="px-2 py-1 bg-primary-500/20 text-primary-400 rounded text-xs">
                Source: {selectedSource}
              </span>
            )}
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedTag('');
                setSelectedSource('');
              }}
              className="ml-auto text-xs text-dark-400 hover:text-dark-100"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="glass border border-dark-700 rounded-xl p-12 text-center">
          <Search className="w-16 h-16 text-dark-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-dark-300 mb-2">No notes found</h3>
          <p className="text-dark-400">
            {notes.length === 0
              ? 'Create your first note to get started'
              : 'Try adjusting your filters'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNotes.map((note) => (
            <NoteCard key={note.id} note={note} onDelete={handleDelete} />
          ))}
        </div>
      )}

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
