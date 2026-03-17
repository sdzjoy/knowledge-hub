import { useNavigate } from 'react-router-dom';
import { Clock, FileText, Github, MessageCircle, Trash2 } from 'lucide-react';
import type { Note } from '../types';
import TagBadge from './TagBadge';
import { formatDistanceToNow } from 'date-fns';

interface NoteCardProps {
  note: Note;
  onDelete?: (id: string) => void;
}

export default function NoteCard({ note, onDelete }: NoteCardProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/notes/${note.id}`);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${note.title}"?`)) {
      onDelete?.(note.id);
    }
  };

  const getSourceIcon = () => {
    switch (note.source) {
      case 'github':
        return <Github className="w-4 h-4" />;
      case 'notion':
        return <FileText className="w-4 h-4" />;
      case 'wechat':
        return <MessageCircle className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const contentPreview = note.content.slice(0, 100) + (note.content.length > 100 ? '...' : '');

  return (
    <div
      onClick={handleClick}
      className="glass border border-dark-700 rounded-xl p-5 hover:border-primary-500/50 hover:glow transition-all cursor-pointer group animate-fade-in"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-semibold text-dark-50 group-hover:text-primary-400 transition-colors flex-1">
          {note.title}
        </h3>
        {onDelete && (
          <button
            onClick={handleDelete}
            className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 p-1 rounded hover:bg-red-500/20 hover:text-red-400 text-dark-400"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Content Preview */}
      <p className="text-sm text-dark-300 mb-4 line-clamp-3">{contentPreview}</p>

      {/* Tags */}
      {note.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {note.tags.map((tag) => (
            <TagBadge key={tag.id} tag={tag} />
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-dark-400">
        <div className="flex items-center gap-2">
          {getSourceIcon()}
          <span className="capitalize">{note.source}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{formatDistanceToNow(new Date(note.updated_at), { addSuffix: true })}</span>
        </div>
      </div>
    </div>
  );
}
