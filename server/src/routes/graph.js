const express = require('express');
const router = express.Router();
const { getDb } = require('../db/schema');

// GET / - Get knowledge graph data
router.get('/', (req, res) => {
  try {
    const db = getDb();

    // Get all notes with their tags
    const notes = db.prepare(`
      SELECT n.id, n.title,
        GROUP_CONCAT(t.name) as tag_names,
        GROUP_CONCAT(t.id) as tag_ids,
        GROUP_CONCAT(t.color) as tag_colors
      FROM notes n
      LEFT JOIN note_tags nt ON n.id = nt.note_id
      LEFT JOIN tags t ON nt.tag_id = t.id
      WHERE n.is_archived = 0
      GROUP BY n.id
    `).all();

    // Get all note links
    const links = db.prepare(`
      SELECT source_id, target_id, relationship
      FROM note_links
    `).all();

    // Format nodes with tags
    const nodes = notes.map(note => {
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

      return {
        id: note.id,
        title: note.title,
        tags: tags.map(t => t.name)
      };
    });

    // Format links
    const formattedLinks = links.map(link => ({
      source: link.source_id,
      target: link.target_id,
      relationship: link.relationship || 'related'
    }));

    res.json({
      success: true,
      data: {
        nodes: nodes,
        links: formattedLinks
      }
    });
  } catch (error) {
    console.error('Error fetching graph data:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
