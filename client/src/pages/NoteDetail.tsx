import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, X, Edit3, Sparkles, Tag as TagIcon, Link2, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { getNote, updateNote, extractTags, summarizeContent, getTags, createTag } from '../services/api';
import type { Note, Tag } from '../types';
import TagBadge from '../components/TagBadge';
import { format } from 'date-fns';

export default function NoteDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [note, setNote] = useState<Note | null>(null);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedContent, setEditedContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isExtractingTags, setIsExtractingTags] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [showTagInput, setShowTagInput] = useState(false);
  const [newTagName, setNewTagName] = useState('');

  useEffect(() => {
    if (id) {
      loadNote();
      loadTags();
    }
  }, [id]);

  const loadNote = async () => {
    try {
      const data = await getNote(id!);
      setNote(data);
      setEditedTitle(data.title);
      setEditedContent(data.content);
    } catch (error) {
      console.error('Failed to load note:', error);
      alert('Failed to load note');
      navigate('/notes');
    } finally {
      setIsLoading(false);
    }
  };

  const loadTags = async () => {
    try {
      const data = await getTags();
      setAllTags(data);
    } catch (error) {
      console.error('Failed to load tags:', error);
    }
  };

  const handleSave = async () => {
    if (!note) return;

    setIsSaving(true);
    try {
      const updated = await updateNote(note.id, {
        title: editedTitle,
        content: editedContent,
      });
      setNote(updated);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to save note:', error);
      alert('Failed to save note');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (note) {
      setEditedTitle(note.title);
      setEditedContent(note.content);
    }
    setIsEditing(false);
  };

  const handleExtractTags = async () => {
    if (!note) return;

    setIsExtractingTags(true);
    try {
      const extractedTags = await extractTags(note.content);

      // Create tags that don't exist yet
      for (const tagName of extractedTags) {
        const exists = allTags.some((t) => t.name.toLowerCase() === tagName.toLowerCase());
        if (!exists) {
          const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];
          const color = colors[Math.floor(Math.random() * colors.length)];
          await createTag({ name: tagName, color });
        }
      }

      await loadNote();
      await loadTags();
    } catch (error) {
      console.error('Failed to extract tags:', error);
      alert('Failed to extract tags');
    } finally {
      setIsExtractingTags(false);
    }
  };

  const handleSummarize = async () => {
    if (!note) return;

    setIsSummarizing(true);
    try {
      const summary = await summarizeContent(note.content);
      const updated = await updateNote(note.id, { summary });
      setNote(updated);
    } catch (error) {
      console.error('Failed to generate summary:', error);
      alert('Failed to generate summary');
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleAddTag = async () => {
    if (!newTagName.trim() || !note) return;

    try {
      // Check if tag exists
      let tag = allTags.find((t) => t.name.toLowerCase() === newTagName.toLowerCase());

      if (!tag) {
        // Create new tag
        const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        tag = await createTag({ name: newTagName, color });
        await loadTags();
      }

      await loadNote();
      setNewTagName('');
      setShowTagInput(false);
    } catch (error) {
      console.error('Failed to add tag:', error);
      alert('Failed to add tag');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-dark-400">Loading...</div>
      </div>
    );
  }

  if (!note) {
    return null;
  }

  return (
    <div className="min-h-screen p-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate('/notes')}
          className="p-2 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-dark-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-dark-50">
              {isEditing ? 'Edit Note' : note.title}
            </h1>
          </div>
          <p className="text-dark-400 text-sm mt-1">
            Created {format(new Date(note.created_at), 'PPP')} • Updated{' '}
            {format(new Date(note.updated_at), 'PPP')}
          </p>
        </div>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <Edit3 className="w-4 h-4" />
            Edit
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:bg-dark-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save
            </button>
            <button
              onClick={handleCancel}
              disabled={isSaving}
              className="flex items-center gap-2 border border-dark-600 text-dark-300 hover:bg-dark-800 hover:text-dark-100 px-4 py-2 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title */}
          {isEditing && (
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">Title</label>
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-3 text-dark-100 text-2xl font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          )}

          {/* Content */}
          <div className="glass border border-dark-700 rounded-xl p-6">
            {isEditing ? (
              <div>
                <label className="block text-sm font-medium text-dark-200 mb-2">Content</label>
                <textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-3 text-dark-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent min-h-[400px] resize-y font-mono text-sm"
                />
              </div>
            ) : (
              <div className="prose prose-invert prose-primary max-w-none">
                <ReactMarkdown>{note.content}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Tags */}
          <div className="glass border border-dark-700 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-dark-50 flex items-center gap-2">
                <TagIcon className="w-4 h-4" />
                Tags
              </h3>
              <button
                onClick={handleExtractTags}
                disabled={isExtractingTags}
                className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1"
              >
                {isExtractingTags ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3" />
                )}
                Auto-extract
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              {note.tags.map((tag) => (
                <TagBadge key={tag.id} tag={tag} />
              ))}
            </div>

            {showTagInput ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                  placeholder="Tag name"
                  className="flex-1 bg-dark-800 border border-dark-600 rounded px-2 py-1 text-sm text-dark-100 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  autoFocus
                />
                <button
                  onClick={handleAddTag}
                  className="px-3 py-1 bg-primary-600 text-white text-sm rounded hover:bg-primary-700"
                >
                  Add
                </button>
                <button
                  onClick={() => {
                    setShowTagInput(false);
                    setNewTagName('');
                  }}
                  className="px-2 py-1 text-dark-400 hover:text-dark-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowTagInput(true)}
                className="w-full py-2 border border-dashed border-dark-600 rounded-lg text-sm text-dark-400 hover:border-primary-500 hover:text-primary-400 transition-colors"
              >
                + Add Tag
              </button>
            )}
          </div>

          {/* Summary */}
          <div className="glass border border-dark-700 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-dark-50 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                AI Summary
              </h3>
              <button
                onClick={handleSummarize}
                disabled={isSummarizing}
                className="text-xs text-primary-400 hover:text-primary-300"
              >
                {isSummarizing ? 'Generating...' : 'Regenerate'}
              </button>
            </div>

            {note.summary ? (
              <p className="text-sm text-dark-300 leading-relaxed">{note.summary}</p>
            ) : (
              <p className="text-sm text-dark-500 italic">No summary generated yet</p>
            )}
          </div>

          {/* Source Info */}
          <div className="glass border border-dark-700 rounded-xl p-5">
            <h3 className="font-semibold text-dark-50 flex items-center gap-2 mb-3">
              <Link2 className="w-4 h-4" />
              Source
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-dark-400">Type</span>
                <span className="text-dark-100 capitalize">{note.source}</span>
              </div>
              {note.source_url && (
                <div className="flex justify-between">
                  <span className="text-dark-400">URL</span>
                  <a
                    href={note.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-400 hover:text-primary-300 truncate max-w-[150px]"
                  >
                    {note.source_url}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
