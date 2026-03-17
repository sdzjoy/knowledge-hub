const express = require('express');
const router = express.Router();
const { getDb } = require('../db/schema');
const { v4: uuidv4 } = require('uuid');
const { extractTags, generateSummary } = require('../services/ai');

// GET / - List all notes with filters
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { q, tag, source } = req.query;

    let query = `
      SELECT DISTINCT n.*,
        GROUP_CONCAT(t.name) as tag_names,
        GROUP_CONCAT(t.id) as tag_ids,
        GROUP_CONCAT(t.color) as tag_colors
      FROM notes n
      LEFT JOIN note_tags nt ON n.id = nt.note_id
      LEFT JOIN tags t ON nt.tag_id = t.id
      WHERE n.is_archived = 0
    `;

    const params = [];

    // Text search filter
    if (q) {
      query += ` AND (n.title LIKE ? OR n.content LIKE ? OR n.summary LIKE ?)`;
      const searchTerm = `%${q}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    // Source filter
    if (source) {
      query += ` AND n.source = ?`;
      params.push(source);
    }

    query += ` GROUP BY n.id ORDER BY n.updated_at DESC`;

    let notes = db.prepare(query).all(...params);

    // Tag filter (applied after grouping)
    if (tag) {
      notes = notes.filter(note => {
        if (!note.tag_names) return false;
        const tags = note.tag_names.split(',');
        return tags.includes(tag);
      });
    }

    // Format notes with tags array
    notes = notes.map(note => {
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

    res.json({ success: true, data: notes });
  } catch (error) {
    console.error('Error fetching notes:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /:id - Get single note with tags
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;

    const note = db.prepare(`
      SELECT n.*,
        GROUP_CONCAT(t.name) as tag_names,
        GROUP_CONCAT(t.id) as tag_ids,
        GROUP_CONCAT(t.color) as tag_colors
      FROM notes n
      LEFT JOIN note_tags nt ON n.id = nt.note_id
      LEFT JOIN tags t ON nt.tag_id = t.id
      WHERE n.id = ?
      GROUP BY n.id
    `).get(id);

    if (!note) {
      return res.status(404).json({ success: false, error: 'Note not found' });
    }

    // Format tags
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
    const formattedNote = {
      ...noteData,
      tags
    };

    res.json({ success: true, data: formattedNote });
  } catch (error) {
    console.error('Error fetching note:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST / - Create note
router.post('/', async (req, res) => {
  try {
    const db = getDb();
    const { title, content, source = 'manual', source_url = null } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, error: 'Title and content are required' });
    }

    const id = uuidv4();
    const now = new Date().toISOString();

    // Generate AI summary and extract tags
    let summary = '';
    let extractedTags = [];

    try {
      [summary, extractedTags] = await Promise.all([
        generateSummary(content),
        extractTags(content)
      ]);
    } catch (aiError) {
      console.error('AI processing error:', aiError);
      // Continue without AI features if they fail
    }

    // Insert note
    db.prepare(`
      INSERT INTO notes (id, title, content, summary, source, source_url, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, title, content, summary, source, source_url, now, now);

    // Process tags
    if (extractedTags.length > 0) {
      const tagInsert = db.prepare('INSERT OR IGNORE INTO tags (name, color) VALUES (?, ?)');
      const noteTagInsert = db.prepare('INSERT INTO note_tags (note_id, tag_id) VALUES (?, ?)');

      for (const tagName of extractedTags) {
        // Generate a random color for new tags
        const color = '#' + Math.floor(Math.random()*16777215).toString(16);
        tagInsert.run(tagName, color);

        // Get tag id and create association
        const tag = db.prepare('SELECT id FROM tags WHERE name = ?').get(tagName);
        if (tag) {
          noteTagInsert.run(id, tag.id);
        }
      }
    }

    // Fetch the created note with tags
    const createdNote = db.prepare(`
      SELECT n.*,
        GROUP_CONCAT(t.name) as tag_names,
        GROUP_CONCAT(t.id) as tag_ids,
        GROUP_CONCAT(t.color) as tag_colors
      FROM notes n
      LEFT JOIN note_tags nt ON n.id = nt.note_id
      LEFT JOIN tags t ON nt.tag_id = t.id
      WHERE n.id = ?
      GROUP BY n.id
    `).get(id);

    // Format tags
    const tags = [];
    if (createdNote.tag_names) {
      const names = createdNote.tag_names.split(',');
      const ids = createdNote.tag_ids.split(',');
      const colors = createdNote.tag_colors.split(',');

      for (let i = 0; i < names.length; i++) {
        tags.push({
          id: parseInt(ids[i]),
          name: names[i],
          color: colors[i]
        });
      }
    }

    const { tag_names, tag_ids, tag_colors, ...noteData } = createdNote;
    const formattedNote = {
      ...noteData,
      tags
    };

    res.json({ success: true, data: formattedNote });
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /:id - Update note
router.put('/:id', async (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const { title, content, source, source_url, is_archived } = req.body;

    // Check if note exists
    const existingNote = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
    if (!existingNote) {
      return res.status(404).json({ success: false, error: 'Note not found' });
    }

    const now = new Date().toISOString();
    const contentChanged = content && content !== existingNote.content;

    // Re-generate AI summary and extract tags if content changed
    let summary = existingNote.summary;
    let extractedTags = [];

    if (contentChanged) {
      try {
        [summary, extractedTags] = await Promise.all([
          generateSummary(content),
          extractTags(content)
        ]);
      } catch (aiError) {
        console.error('AI processing error:', aiError);
      }
    }

    // Update note
    const updateFields = [];
    const updateValues = [];

    if (title !== undefined) {
      updateFields.push('title = ?');
      updateValues.push(title);
    }
    if (content !== undefined) {
      updateFields.push('content = ?');
      updateValues.push(content);
    }
    if (contentChanged && summary) {
      updateFields.push('summary = ?');
      updateValues.push(summary);
    }
    if (source !== undefined) {
      updateFields.push('source = ?');
      updateValues.push(source);
    }
    if (source_url !== undefined) {
      updateFields.push('source_url = ?');
      updateValues.push(source_url);
    }
    if (is_archived !== undefined) {
      updateFields.push('is_archived = ?');
      updateValues.push(is_archived ? 1 : 0);
    }

    updateFields.push('updated_at = ?');
    updateValues.push(now);
    updateValues.push(id);

    db.prepare(`
      UPDATE notes
      SET ${updateFields.join(', ')}
      WHERE id = ?
    `).run(...updateValues);

    // Update tags if content changed
    if (contentChanged && extractedTags.length > 0) {
      // Remove old tag associations
      db.prepare('DELETE FROM note_tags WHERE note_id = ?').run(id);

      const tagInsert = db.prepare('INSERT OR IGNORE INTO tags (name, color) VALUES (?, ?)');
      const noteTagInsert = db.prepare('INSERT INTO note_tags (note_id, tag_id) VALUES (?, ?)');

      for (const tagName of extractedTags) {
        const color = '#' + Math.floor(Math.random()*16777215).toString(16);
        tagInsert.run(tagName, color);

        const tag = db.prepare('SELECT id FROM tags WHERE name = ?').get(tagName);
        if (tag) {
          noteTagInsert.run(id, tag.id);
        }
      }
    }

    // Fetch updated note
    const updatedNote = db.prepare(`
      SELECT n.*,
        GROUP_CONCAT(t.name) as tag_names,
        GROUP_CONCAT(t.id) as tag_ids,
        GROUP_CONCAT(t.color) as tag_colors
      FROM notes n
      LEFT JOIN note_tags nt ON n.id = nt.note_id
      LEFT JOIN tags t ON nt.tag_id = t.id
      WHERE n.id = ?
      GROUP BY n.id
    `).get(id);

    // Format tags
    const tags = [];
    if (updatedNote.tag_names) {
      const names = updatedNote.tag_names.split(',');
      const ids = updatedNote.tag_ids.split(',');
      const colors = updatedNote.tag_colors.split(',');

      for (let i = 0; i < names.length; i++) {
        tags.push({
          id: parseInt(ids[i]),
          name: names[i],
          color: colors[i]
        });
      }
    }

    const { tag_names, tag_ids, tag_colors, ...noteData } = updatedNote;
    const formattedNote = {
      ...noteData,
      tags
    };

    res.json({ success: true, data: formattedNote });
  } catch (error) {
    console.error('Error updating note:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /:id - Delete note
router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;

    // Check if note exists
    const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
    if (!note) {
      return res.status(404).json({ success: false, error: 'Note not found' });
    }

    // Delete note (cascading deletes will handle note_tags and note_links)
    db.prepare('DELETE FROM notes WHERE id = ?').run(id);

    res.json({ success: true, data: { id } });
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
