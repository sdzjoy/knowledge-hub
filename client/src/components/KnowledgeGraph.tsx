import { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import type { GraphData, GraphNode, GraphLink } from '../types';

interface Props {
  data: GraphData;
  onNodeClick?: (node: GraphNode) => void;
  selectedTag?: string | null;
}

interface SimNode extends GraphNode, d3.SimulationNodeDatum {}
interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  relationship: string;
}

const TAG_COLORS: Record<string, string> = {
  'AI': '#f59e0b',
  '人工智能': '#f59e0b',
  '编程': '#3b82f6',
  'JavaScript': '#eab308',
  'Python': '#22c55e',
  'React': '#06b6d4',
  'Web开发': '#8b5cf6',
  '数据库': '#ef4444',
  '架构': '#ec4899',
  '机器学习': '#f97316',
  '深度学习': '#a855f7',
  '算法': '#14b8a6',
  '前端': '#06b6d4',
  '后端': '#6366f1',
  'DevOps': '#84cc16',
  '设计模式': '#e879f9',
};

function getNodeColor(tags: string[]): string {
  for (const tag of tags) {
    if (TAG_COLORS[tag]) return TAG_COLORS[tag];
  }
  return '#3b82f6';
}

export default function KnowledgeGraph({ data, onNodeClick, selectedTag }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredNode, setHoveredNode] = useState<SimNode | null>(null);
  const simulationRef = useRef<d3.Simulation<SimNode, SimLink> | null>(null);

  const buildGraph = useCallback(() => {
    if (!svgRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Clear previous
    d3.select(svgRef.current).selectAll('*').remove();

    // Filter data based on selected tag
    let filteredNodes = [...data.nodes] as SimNode[];
    let filteredLinks = data.links.map(l => ({ ...l })) as SimLink[];

    if (selectedTag) {
      const nodeIds = new Set(
        filteredNodes.filter(n => n.tags.includes(selectedTag)).map(n => n.id)
      );
      filteredNodes = filteredNodes.filter(n => nodeIds.has(n.id));
      filteredLinks = filteredLinks.filter(
        l => nodeIds.has(l.source as string) && nodeIds.has(l.target as string)
      );
    }

    if (filteredNodes.length === 0) return;

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // Defs for gradients and filters
    const defs = svg.append('defs');

    // Glow filter
    const filter = defs.append('filter').attr('id', 'glow');
    filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Arrow marker
    defs.append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', 25)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .append('path')
      .attr('d', 'M 0,-5 L 10,0 L 0,5')
      .attr('fill', '#475569')
      .style('opacity', 0.6);

    // Create zoom behavior
    const g = svg.append('g');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Center initially
    const initialTransform = d3.zoomIdentity.translate(width / 2, height / 2).scale(0.8);
    svg.call(zoom.transform, initialTransform);

    // Simulation
    const simulation = d3.forceSimulation<SimNode>(filteredNodes)
      .force('link', d3.forceLink<SimNode, SimLink>(filteredLinks)
        .id(d => d.id)
        .distance(120)
        .strength(0.5))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(0, 0))
      .force('collision', d3.forceCollide().radius(40))
      .force('x', d3.forceX(0).strength(0.05))
      .force('y', d3.forceY(0).strength(0.05));

    simulationRef.current = simulation;

    // Links
    const link = g.append('g')
      .selectAll('line')
      .data(filteredLinks)
      .join('line')
      .attr('stroke', '#334155')
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0.4)
      .attr('marker-end', 'url(#arrowhead)');

    // Link labels
    const linkLabel = g.append('g')
      .selectAll('text')
      .data(filteredLinks)
      .join('text')
      .text(d => d.relationship)
      .attr('font-size', 9)
      .attr('fill', '#64748b')
      .attr('text-anchor', 'middle')
      .attr('dy', -5)
      .style('pointer-events', 'none');

    // Node groups
    const node = g.append('g')
      .selectAll<SVGGElement, SimNode>('g')
      .data(filteredNodes)
      .join('g')
      .style('cursor', 'pointer');

    // Node outer glow circle
    node.append('circle')
      .attr('r', 22)
      .attr('fill', d => getNodeColor(d.tags))
      .attr('opacity', 0.15)
      .attr('class', 'node-glow');

    // Node main circle
    node.append('circle')
      .attr('r', 16)
      .attr('fill', d => {
        const color = getNodeColor(d.tags);
        return color;
      })
      .attr('stroke', d => getNodeColor(d.tags))
      .attr('stroke-width', 2)
      .attr('fill-opacity', 0.2)
      .attr('filter', 'url(#glow)');

    // Node inner dot
    node.append('circle')
      .attr('r', 4)
      .attr('fill', d => getNodeColor(d.tags))
      .attr('opacity', 0.9);

    // Node labels
    node.append('text')
      .text(d => d.title.length > 12 ? d.title.slice(0, 12) + '...' : d.title)
      .attr('x', 0)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('font-size', 11)
      .attr('fill', '#cbd5e1')
      .attr('font-weight', 500)
      .style('pointer-events', 'none');

    // Hover effects
    node.on('mouseover', function(_event, d) {
      setHoveredNode(d);
      d3.select(this).select('.node-glow')
        .transition().duration(200)
        .attr('r', 30)
        .attr('opacity', 0.3);
      d3.select(this).selectAll('circle:not(.node-glow)')
        .transition().duration(200)
        .attr('r', (_, i) => i === 0 ? 20 : 5);

      // Highlight connected links
      link.attr('stroke-opacity', l => {
        const src = typeof l.source === 'object' ? (l.source as SimNode).id : l.source;
        const tgt = typeof l.target === 'object' ? (l.target as SimNode).id : l.target;
        return src === d.id || tgt === d.id ? 0.8 : 0.1;
      }).attr('stroke', l => {
        const src = typeof l.source === 'object' ? (l.source as SimNode).id : l.source;
        const tgt = typeof l.target === 'object' ? (l.target as SimNode).id : l.target;
        return src === d.id || tgt === d.id ? getNodeColor(d.tags) : '#334155';
      });
    })
    .on('mouseout', function() {
      setHoveredNode(null);
      d3.select(this).select('.node-glow')
        .transition().duration(200)
        .attr('r', 22)
        .attr('opacity', 0.15);
      d3.select(this).selectAll('circle:not(.node-glow)')
        .transition().duration(200)
        .attr('r', (_, i) => i === 0 ? 16 : 4);
      link.attr('stroke-opacity', 0.4).attr('stroke', '#334155');
    })
    .on('click', (_event, d) => {
      if (onNodeClick) onNodeClick(d);
    });

    // Drag behavior
    const drag = d3.drag<SVGGElement, SimNode>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    node.call(drag);

    // Tick
    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as SimNode).x!)
        .attr('y1', d => (d.source as SimNode).y!)
        .attr('x2', d => (d.target as SimNode).x!)
        .attr('y2', d => (d.target as SimNode).y!);

      linkLabel
        .attr('x', d => ((d.source as SimNode).x! + (d.target as SimNode).x!) / 2)
        .attr('y', d => ((d.source as SimNode).y! + (d.target as SimNode).y!) / 2);

      node.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Animate in
    node.attr('opacity', 0)
      .transition().delay((_, i) => i * 50).duration(500)
      .attr('opacity', 1);

    link.attr('opacity', 0)
      .transition().delay(300).duration(500)
      .attr('opacity', 1);

    return () => {
      simulation.stop();
    };
  }, [data, selectedTag, onNodeClick]);

  useEffect(() => {
    buildGraph();
    const handleResize = () => buildGraph();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (simulationRef.current) simulationRef.current.stop();
    };
  }, [buildGraph]);

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[500px]">
      <svg ref={svgRef} className="w-full h-full" />
      {hoveredNode && (
        <div className="absolute top-4 left-4 glass rounded-xl p-4 animate-fade-in max-w-xs">
          <h3 className="text-sm font-semibold text-dark-100 mb-1">{hoveredNode.title}</h3>
          <div className="flex flex-wrap gap-1">
            {hoveredNode.tags.map(tag => (
              <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
