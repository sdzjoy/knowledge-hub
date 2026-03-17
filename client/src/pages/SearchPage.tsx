import { useState } from 'react';
import { Search, Sparkles, FileQuestion } from 'lucide-react';
import { searchNotes } from '../services/api';
import type { SearchResult } from '../types';
import { useNavigate } from 'react-router-dom';
import TagBadge from '../components/TagBadge';
import { formatDistanceToNow } from 'date-fns';

export default function SearchPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!query.trim()) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      const data = await searchNotes(query);
      setResults(data);
    } catch (error) {
      console.error('Search failed:', error);
      alert('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const highlightMatch = (text: string, maxLength: number = 200): string => {
    const snippet = text.slice(0, maxLength);
    return snippet + (text.length > maxLength ? '...' : '');
  };

  return (
    <div className="min-h-screen p-8 animate-fade-in">
      {/* Header */}
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-500/20 mb-6 glow">
            <Search className="w-8 h-8 text-primary-400" />
          </div>
          <h1 className="text-4xl font-bold text-dark-50 mb-3">Search Knowledge Base</h1>
          <p className="text-dark-400 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            AI-powered semantic search
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-12">
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What are you looking for?"
              className="w-full bg-dark-800 border border-dark-600 rounded-xl px-6 py-4 pr-32 text-dark-100 text-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent glow"
              autoFocus
            />
            <button
              type="submit"
              disabled={isSearching || !query.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:bg-dark-700 disabled:text-dark-500 text-white font-medium px-6 py-2 rounded-lg transition-colors"
            >
              <Search className="w-4 h-4" />
              {isSearching ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>

        {/* Results */}
        {!hasSearched ? (
          <div className="glass border border-dark-700 rounded-xl p-12 text-center">
            <Search className="w-16 h-16 text-dark-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-dark-300 mb-2">
              Enter a query to search your knowledge base
            </h3>
            <p className="text-dark-400">
              Try searching for concepts, keywords, or questions
            </p>
          </div>
        ) : isSearching ? (
          <div className="glass border border-dark-700 rounded-xl p-12 text-center">
            <div className="flex items-center justify-center gap-3 text-primary-400">
              <div className="w-6 h-6 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
              <span>Searching...</span>
            </div>
          </div>
        ) : results.length === 0 ? (
          <div className="glass border border-dark-700 rounded-xl p-12 text-center">
            <FileQuestion className="w-16 h-16 text-dark-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-dark-300 mb-2">No results found</h3>
            <p className="text-dark-400">
              Try different keywords or check your spelling
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-dark-50">
                Found {results.length} result{results.length !== 1 ? 's' : ''}
              </h2>
              <span className="text-sm text-dark-400">
                Sorted by relevance
              </span>
            </div>

            {results.map((result) => (
              <div
                key={result.id}
                onClick={() => navigate(`/notes/${result.id}`)}
                className="glass border border-dark-700 rounded-xl p-6 hover:border-primary-500/50 hover:glow transition-all cursor-pointer group"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-xl font-semibold text-dark-50 group-hover:text-primary-400 transition-colors flex-1">
                    {result.title}
                  </h3>
                  <div className="ml-4 flex items-center gap-2">
                    <div
                      className="px-3 py-1 rounded-full text-sm font-medium"
                      style={{
                        backgroundColor: `rgba(59, 130, 246, ${result.score / 100})`,
                        color: '#60a5fa',
                      }}
                    >
                      {Math.round(result.score)}% match
                    </div>
                  </div>
                </div>

                {/* Content Snippet */}
                <p className="text-dark-300 mb-4 leading-relaxed">
                  {highlightMatch(result.content)}
                </p>

                {/* Tags */}
                {result.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {result.tags.map((tag) => (
                      <TagBadge key={tag.id} tag={tag} />
                    ))}
                  </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between text-xs text-dark-400">
                  <span className="capitalize">{result.source}</span>
                  <span>
                    Updated {formatDistanceToNow(new Date(result.updated_at), { addSuffix: true })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
