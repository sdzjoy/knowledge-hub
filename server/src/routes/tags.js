const express = require('express');
const router = express.Router();
const { getDb } = require('../db/schema');

// GET / - List all tags with note count
router.get('/', (req, res) => {
  try {
    const db = getDb();

    const tags = db.prepare(`
      SELECT t.id, t.name, t.color, COUNT(nt.note_id) as note_count
      FROM tags t
      LEFT JOIN note_tags nt ON t.id = nt.tag_id
      GROUP BY t.id
      ORDER BY note_count DESC, t.name ASC
    `).all();

    res.json({ success: true, data: tags });
  } catch (error) {
    console.error('Error fetching tags:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST / - Create tag
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const { name, color } = req.body;

    if (!name || !color) {
      return res.status(400).json({ success: false, error: 'Name and color are required' });
    }

    // Check if tag already exists
    const existingTag = db.prepare('SELECT * FROM tags WHERE name = ?').get(name);
    if (existingTag) {
      return res.status(409).json({ success: false, error: 'Tag already exists' });
    }

    // Insert tag
    const result = db.prepare('INSERT INTO tags (name, color) VALUES (?, ?)').run(name, color);

    // Fetch created tag
    const tag = db.prepare('SELECT * FROM tags WHERE id = ?').get(result.lastInsertRowid);

    res.json({ success: true, data: tag });
  } catch (error) {
    console.error('Error creating tag:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /:id - Delete tag
router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;

    // Check if tag exists
    const tag = db.prepare('SELECT * FROM tags WHERE id = ?').get(id);
    if (!tag) {
      return res.status(404).json({ success: false, error: 'Tag not found' });
    }

    // Delete tag (cascading delete will remove note_tags associations)
    db.prepare('DELETE FROM tags WHERE id = ?').run(id);

    res.json({ success: true, data: { id: parseInt(id) } });
  } catch (error) {
    console.error('Error deleting tag:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
