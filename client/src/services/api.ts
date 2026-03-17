import type { Note, Tag, GraphData, SearchResult, IntegrationStatus } from '../types';

const BASE_URL = '/api';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
  const json = await response.json();
  // Backend wraps responses in { success: true, data: ... }
  if (json && typeof json === 'object' && 'data' in json) {
    return json.data as T;
  }
  return json as T;
}

export async function getNotes(params?: {
  source?: string;
  tag?: string;
  archived?: boolean;
}): Promise<Note[]> {
  const queryParams = new URLSearchParams();
  if (params?.source) queryParams.append('source', params.source);
  if (params?.tag) queryParams.append('tag', params.tag);
  if (params?.archived !== undefined) queryParams.append('archived', String(params.archived));

  const url = `${BASE_URL}/notes${queryParams.toString() ? `?${queryParams}` : ''}`;
  const response = await fetch(url);
  return handleResponse<Note[]>(response);
}

export async function getNote(id: string): Promise<Note> {
  const response = await fetch(`${BASE_URL}/notes/${id}`);
  return handleResponse<Note>(response);
}

export async function createNote(data: {
  title: string;
  content: string;
  source?: string;
  source_url?: string;
}): Promise<Note> {
  const response = await fetch(`${BASE_URL}/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Note>(response);
}

export async function updateNote(
  id: string,
  data: {
    title?: string;
    content?: string;
    summary?: string;
    is_archived?: number;
  }
): Promise<Note> {
  const response = await fetch(`${BASE_URL}/notes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Note>(response);
}

export async function deleteNote(id: string): Promise<void> {
  const response = await fetch(`${BASE_URL}/notes/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete note');
  }
}

export async function getTags(): Promise<Tag[]> {
  const response = await fetch(`${BASE_URL}/tags`);
  return handleResponse<Tag[]>(response);
}

export async function createTag(data: { name: string; color: string }): Promise<Tag> {
  const response = await fetch(`${BASE_URL}/tags`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse<Tag>(response);
}

export async function deleteTag(id: number): Promise<void> {
  const response = await fetch(`${BASE_URL}/tags/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete tag');
  }
}

export async function searchNotes(query: string): Promise<SearchResult[]> {
  const response = await fetch(`${BASE_URL}/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  return handleResponse<SearchResult[]>(response);
}

export async function getGraphData(): Promise<GraphData> {
  const response = await fetch(`${BASE_URL}/graph`);
  return handleResponse<GraphData>(response);
}

export async function extractTags(content: string): Promise<string[]> {
  const response = await fetch(`${BASE_URL}/ai/extract-tags`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
  const data = await handleResponse<{ tags: string[] }>(response);
  return data.tags;
}

export async function summarizeContent(content: string): Promise<string> {
  const response = await fetch(`${BASE_URL}/ai/summarize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
  const data = await handleResponse<{ summary: string }>(response);
  return data.summary;
}

export async function getIntegrationStatus(): Promise<IntegrationStatus> {
  const response = await fetch(`${BASE_URL}/integrations/status`);
  return handleResponse<IntegrationStatus>(response);
}

export async function syncNotion(): Promise<{ synced: number }> {
  const response = await fetch(`${BASE_URL}/integrations/notion/sync`, {
    method: 'POST',
  });
  return handleResponse<{ synced: number }>(response);
}

export async function syncGithub(): Promise<{ synced: number }> {
  const response = await fetch(`${BASE_URL}/integrations/github/sync`, {
    method: 'POST',
  });
  return handleResponse<{ synced: number }>(response);
}

export async function pushWechat(noteId: string): Promise<{ success: boolean }> {
  const response = await fetch(`${BASE_URL}/integrations/wechat/push`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ noteId }),
  });
  return handleResponse<{ success: boolean }>(response);
}
