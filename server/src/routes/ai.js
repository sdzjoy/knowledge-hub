const express = require('express');
const router = express.Router();
const { getDb } = require('../db/schema');
const { extractTags, generateSummary, suggestLinks } = require('../services/ai');

// POST /extract-tags - Extract tags from text content
router.post('/extract-tags', async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || typeof content !== 'string') {
      return res.status(400).json({ success: false, error: 'Content is required' });
    }

    const tags = await extractTags(content);

    res.json({ success: true, data: { tags } });
  } catch (error) {
    console.error('Error extracting tags:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /summarize - Generate summary for content
router.post('/summarize', async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || typeof content !== 'string') {
      return res.status(400).json({ success: false, error: 'Content is required' });
    }

    const summary = await generateSummary(content);

    res.json({ success: true, data: { summary } });
  } catch (error) {
    console.error('Error generating summary:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /suggest-links - Suggest related notes
router.post('/suggest-links', async (req, res) => {
  try {
    const { noteId } = req.body;

    if (!noteId) {
      return res.status(400).json({ success: false, error: 'Note ID is required' });
    }

    const db = getDb();

    // Get all notes with their content
    const notes = db.prepare(`
      SELECT n.id, n.title, n.content, n.summary,
        GROUP_CONCAT(t.name) as tag_names
      FROM notes n
      LEFT JOIN note_tags nt ON n.id = nt.note_id
      LEFT JOIN tags t ON nt.tag_id = t.id
      WHERE n.is_archived = 0
      GROUP BY n.id
    `).all();

    // Format notes
    const formattedNotes = notes.map(note => ({
      ...note,
      tags: note.tag_names ? note.tag_names.split(',') : []
    }));

    // Get AI suggestions
    const suggestions = await suggestLinks(noteId, formattedNotes);

    res.json({ success: true, data: { suggestions } });
  } catch (error) {
    console.error('Error suggesting links:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
