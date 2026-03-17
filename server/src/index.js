const express = require('express');
const cors = require('cors');
const path = require('path');
const { initializeDb } = require('./db/schema');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// API Routes
app.use('/api/notes', require('./routes/notes'));
app.use('/api/tags', require('./routes/tags'));
app.use('/api/search', require('./routes/search'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/graph', require('./routes/graph'));
app.use('/api/integrations', require('./routes/integrations'));

// Serve static files from client/dist for production
app.use(express.static(path.join(__dirname, '../../client/dist')));

// Handle client-side routing - return index.html for all non-API routes
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '../../client/dist/index.html'));
  }
});

// Initialize database and start server
initializeDb();

app.listen(PORT, () => {
  console.log(`Knowledge Hub server running on http://localhost:${PORT}`);
});
