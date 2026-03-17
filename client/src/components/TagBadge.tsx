import { X } from 'lucide-react';
import type { Tag } from '../types';

interface TagBadgeProps {
  tag: Tag | { name: string; color: string };
  onRemove?: () => void;
}

export default function TagBadge({ tag, onRemove }: TagBadgeProps) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-all hover:brightness-110"
      style={{
        backgroundColor: `${tag.color}30`,
        color: tag.color,
        border: `1px solid ${tag.color}50`,
      }}
    >
      {tag.name}
      {onRemove && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onRemove();
          }}
          className="ml-1 hover:bg-black/20 rounded-full p-0.5 transition-colors"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
}
