const express = require('express');
const router = express.Router();
const { getDb } = require('../db/schema');
const { semanticSearch } = require('../services/ai');

// POST / - Semantic search
router.post('/', async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({ success: false, error: 'Query string is required' });
    }

    const db = getDb();

    // Get all notes with their tags
    const notes = db.prepare(`
      SELECT n.id, n.title, n.content, n.summary, n.created_at, n.updated_at,
        GROUP_CONCAT(t.name) as tag_names,
        GROUP_CONCAT(t.id) as tag_ids,
        GROUP_CONCAT(t.color) as tag_colors
      FROM notes n
      LEFT JOIN note_tags nt ON n.id = nt.note_id
      LEFT JOIN tags t ON nt.tag_id = t.id
      WHERE n.is_archived = 0
      GROUP BY n.id
    `).all();

    // Format notes with tags
    const formattedNotes = notes.map(note => {
      const tags = [];
      if (note.tag_names) {
        const names = note.tag_names.split(',');
        const ids = note.tag_ids.split(',');
        const colors = note.tag_colors.split(',');

        for (let i = 0; i < names.length; i++) {
          tags.push({
            id: parseInt(ids[i]),
            name: names[i],
            color: colors[i]
          });
        }
      }

      const { tag_names, tag_ids, tag_colors, ...noteData } = note;
      return {
        ...noteData,
        tags
      };
    });

    // Use AI to perform semantic search
    const results = await semanticSearch(query, formattedNotes);

    res.json({ success: true, data: results });
  } catch (error) {
    console.error('Error performing search:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
