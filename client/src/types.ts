export interface Note {
  id: string;
  title: string;
  content: string;
  summary: string | null;
  source: 'manual' | 'notion' | 'github' | 'wechat';
  source_url: string | null;
  created_at: string;
  updated_at: string;
  is_archived: number;
  tags: Tag[];
}

export interface Tag {
  id: number;
  name: string;
  color: string;
  note_count?: number;
}

export interface NoteLink {
  source_id: string;
  target_id: string;
  relationship: string;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export interface GraphNode {
  id: string;
  title: string;
  tags: string[];
}

export interface GraphLink {
  source: string;
  target: string;
  relationship: string;
}

export interface SearchResult extends Note {
  score: number;
}

export interface IntegrationStatus {
  notion: {
    connected: boolean;
    lastSync: string | null;
  };
  github: {
    connected: boolean;
    lastSync: string | null;
  };
  wechat: {
    connected: boolean;
    lastSync: string | null;
  };
}
