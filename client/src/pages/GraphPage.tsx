import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Network, Filter } from 'lucide-react';
import { getGraphData, getTags } from '../services/api';
import type { GraphData, Tag, GraphNode } from '../types';
import KnowledgeGraph from '../components/KnowledgeGraph';

export default function GraphPage() {
  const navigate = useNavigate();
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [graph, tagsData] = await Promise.all([getGraphData(), getTags()]);
      setGraphData(graph);
      setTags(tagsData);
    } catch (error) {
      console.error('Failed to load graph data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNodeClick = (node: GraphNode) => {
    setSelectedNode(node);
    navigate(`/notes/${node.id}`);
  };

  const filteredNodes = graphData
    ? selectedTag
      ? graphData.nodes.filter((node) => node.tags.includes(selectedTag))
      : graphData.nodes
    : [];

  const filteredLinks = graphData
    ? graphData.links.filter(
        (link) =>
          filteredNodes.some((n) => n.id === link.source) &&
          filteredNodes.some((n) => n.id === link.target)
      )
    : [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-dark-400">Loading graph...</div>
      </div>
    );
  }

  if (!graphData || graphData.nodes.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Network className="w-24 h-24 text-dark-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-dark-300 mb-2">
            No Graph Data Available
          </h3>
          <p className="text-dark-400">
            Create some notes to see your knowledge graph
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col animate-fade-in">
      {/* Header */}
      <div className="p-8 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-dark-50 mb-2">Knowledge Graph</h1>
            <p className="text-dark-400">
              {filteredNodes.length} nodes • {filteredLinks.length} connections
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-8 pb-8 flex gap-6">
        {/* Graph Visualization */}
        <div className="flex-1 glass border border-dark-700 rounded-xl overflow-hidden">
          <KnowledgeGraph
            data={graphData}
            onNodeClick={handleNodeClick}
            selectedTag={selectedTag || null}
          />
        </div>

        {/* Control Panel */}
        <div className="w-80 space-y-6">
          {/* Filters */}
          <div className="glass border border-dark-700 rounded-xl p-5">
            <h3 className="font-semibold text-dark-50 flex items-center gap-2 mb-4">
              <Filter className="w-4 h-4" />
              Filters
            </h3>

            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">
                Filter by Tag
              </label>
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="w-full bg-dark-800 border border-dark-600 rounded-lg px-3 py-2 text-dark-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">All Tags</option>
                {tags.map((tag) => (
                  <option key={tag.id} value={tag.name}>
                    {tag.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedTag && (
              <button
                onClick={() => setSelectedTag('')}
                className="mt-3 w-full text-sm text-primary-400 hover:text-primary-300"
              >
                Clear filter
              </button>
            )}
          </div>

          {/* Node Info */}
          <div className="glass border border-dark-700 rounded-xl p-5">
            <h3 className="font-semibold text-dark-50 mb-4">Node Information</h3>

            {selectedNode ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-dark-400">Title</label>
                  <p className="text-sm text-dark-100 font-medium">{selectedNode.title}</p>
                </div>
                <div>
                  <label className="text-xs text-dark-400">Tags</label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedNode.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-dark-400">Connections</label>
                  <p className="text-sm text-dark-100">
                    {
                      filteredLinks.filter(
                        (l) => l.source === selectedNode.id || l.target === selectedNode.id
                      ).length
                    }
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-dark-400 italic">
                Click on a node to see details
              </p>
            )}
          </div>

          {/* Legend */}
          <div className="glass border border-dark-700 rounded-xl p-5">
            <h3 className="font-semibold text-dark-50 mb-4">Legend</h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-primary-500" />
                <span className="text-dark-300">Note Node</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-0.5 bg-dark-500" />
                <span className="text-dark-300">Reference Link</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-0.5 bg-primary-500" />
                <span className="text-dark-300">Strong Link</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="glass border border-dark-700 rounded-xl p-5">
            <h3 className="font-semibold text-dark-50 mb-4">Statistics</h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-dark-400">Total Nodes</span>
                <span className="text-dark-100 font-medium">
                  {graphData?.nodes.length || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-400">Total Links</span>
                <span className="text-dark-100 font-medium">
                  {graphData?.links.length || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-400">Filtered Nodes</span>
                <span className="text-dark-100 font-medium">{filteredNodes.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-400">Filtered Links</span>
                <span className="text-dark-100 font-medium">{filteredLinks.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
