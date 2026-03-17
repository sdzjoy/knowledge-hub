// Node.js 24+ has native fetch
const AI_GATEWAY_URL = 'https://ai-gateway.happycapy.ai/api/v1/chat/completions';
const AI_MODEL = 'anthropic/claude-haiku-4.5';

async function callAI(messages, temperature = 0.7) {
  const apiKey = process.env.AI_GATEWAY_API_KEY;

  if (!apiKey) {
    throw new Error('AI_GATEWAY_API_KEY environment variable is not set');
  }

  const response = await fetch(AI_GATEWAY_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: messages,
      temperature: temperature,
      max_tokens: 1000
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`AI Gateway error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

/**
 * Extract tags from content
 * @param {string} content - The note content
 * @returns {Promise<string[]>} Array of tag strings
 */
async function extractTags(content) {
  try {
    const messages = [
      {
        role: 'system',
        content: 'You are a helpful assistant that extracts relevant tags from text content. Return only a JSON array of tag strings (3-5 tags maximum). Tags should be concise, relevant, and use Chinese where appropriate for Chinese content. Example: ["JavaScript", "React", "Web开发"]'
      },
      {
        role: 'user',
        content: `Extract relevant tags from the following content:\n\n${content.substring(0, 2000)}`
      }
    ];

    const response = await callAI(messages, 0.3);

    // Parse JSON response
    const tags = JSON.parse(response);

    // Validate and return
    if (Array.isArray(tags)) {
      return tags.slice(0, 5).filter(tag => typeof tag === 'string' && tag.length > 0);
    }

    return [];
  } catch (error) {
    console.error('Error extracting tags:', error);
    return [];
  }
}

/**
 * Generate a summary for content
 * @param {string} content - The note content
 * @returns {Promise<string>} Summary text (2-3 sentences)
 */
async function generateSummary(content) {
  try {
    const messages = [
      {
        role: 'system',
        content: 'You are a helpful assistant that creates concise summaries. Generate a 2-3 sentence summary that captures the key points. Use the same language as the content (Chinese for Chinese content, English for English content).'
      },
      {
        role: 'user',
        content: `Summarize the following content:\n\n${content.substring(0, 3000)}`
      }
    ];

    const summary = await callAI(messages, 0.5);
    return summary.trim();
  } catch (error) {
    console.error('Error generating summary:', error);
    return '';
  }
}

/**
 * Perform semantic search on notes
 * @param {string} query - The search query
 * @param {Array} notes - Array of note objects
 * @returns {Promise<Array>} Array of notes with relevance scores, sorted by relevance
 */
async function semanticSearch(query, notes) {
  try {
    // Create a simplified version of notes for AI processing
    const noteSummaries = notes.map(note => ({
      id: note.id,
      title: note.title,
      summary: note.summary || note.content.substring(0, 200),
      tags: note.tags ? note.tags.map(t => t.name).join(', ') : ''
    }));

    const messages = [
      {
        role: 'system',
        content: 'You are a helpful assistant that ranks notes by relevance to a search query. Analyze the query and the provided notes, then return a JSON array of note IDs sorted by relevance (most relevant first). Include a relevance score (0-100) for each. Return format: [{"id": "note-id", "score": 95}, ...]. Only include notes with score > 30.'
      },
      {
        role: 'user',
        content: `Search query: "${query}"\n\nNotes:\n${JSON.stringify(noteSummaries, null, 2)}`
      }
    ];

    const response = await callAI(messages, 0.3);
    const rankings = JSON.parse(response);

    // Match rankings with full note data
    const results = [];
    for (const ranking of rankings) {
      const note = notes.find(n => n.id === ranking.id);
      if (note) {
        results.push({
          ...note,
          relevanceScore: ranking.score
        });
      }
    }

    return results;
  } catch (error) {
    console.error('Error performing semantic search:', error);

    // Fallback: basic text search
    const lowerQuery = query.toLowerCase();
    return notes
      .filter(note => {
        const searchText = `${note.title} ${note.content} ${note.summary || ''}`.toLowerCase();
        return searchText.includes(lowerQuery);
      })
      .map(note => ({
        ...note,
        relevanceScore: 50
      }))
      .slice(0, 10);
  }
}

/**
 * Suggest related notes for a given note
 * @param {string} noteId - The note ID to find related notes for
 * @param {Array} allNotes - Array of all note objects
 * @returns {Promise<Array>} Array of suggested related notes with relationship descriptions
 */
async function suggestLinks(noteId, allNotes) {
  try {
    const targetNote = allNotes.find(n => n.id === noteId);
    if (!targetNote) {
      return [];
    }

    // Exclude the target note itself
    const otherNotes = allNotes.filter(n => n.id !== noteId);

    // Create simplified versions for AI processing
    const noteSummaries = otherNotes.map(note => ({
      id: note.id,
      title: note.title,
      summary: note.summary || note.content.substring(0, 200),
      tags: note.tags ? note.tags.join(', ') : ''
    }));

    const messages = [
      {
        role: 'system',
        content: 'You are a helpful assistant that suggests related notes based on content similarity and relevance. Analyze the target note and suggest up to 5 related notes. Return JSON format: [{"id": "note-id", "relationship": "brief description of how they relate", "score": 85}, ...]. Only include notes with score > 50.'
      },
      {
        role: 'user',
        content: `Target note:\nTitle: ${targetNote.title}\nContent: ${targetNote.content.substring(0, 1000)}\nTags: ${targetNote.tags ? targetNote.tags.join(', ') : 'none'}\n\nOther notes:\n${JSON.stringify(noteSummaries, null, 2)}`
      }
    ];

    const response = await callAI(messages, 0.5);
    const suggestions = JSON.parse(response);

    // Match suggestions with full note data
    const results = [];
    for (const suggestion of suggestions) {
      const note = otherNotes.find(n => n.id === suggestion.id);
      if (note) {
        results.push({
          id: note.id,
          title: note.title,
          relationship: suggestion.relationship || 'related',
          score: suggestion.score || 50
        });
      }
    }

    return results.slice(0, 5);
  } catch (error) {
    console.error('Error suggesting links:', error);

    // Fallback: suggest notes with common tags
    const targetNote = allNotes.find(n => n.id === noteId);
    if (!targetNote || !targetNote.tags) {
      return [];
    }

    const targetTags = new Set(targetNote.tags);
    const suggestions = allNotes
      .filter(n => n.id !== noteId && n.tags && n.tags.length > 0)
      .map(note => {
        const commonTags = note.tags.filter(tag => targetTags.has(tag));
        return {
          id: note.id,
          title: note.title,
          relationship: commonTags.length > 0 ? `共同标签: ${commonTags.join(', ')}` : 'related',
          score: commonTags.length * 20
        };
      })
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    return suggestions;
  }
}

module.exports = {
  extractTags,
  generateSummary,
  semanticSearch,
  suggestLinks
};
