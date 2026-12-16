const path = require('path');
const express = require('express');
const cors = require('cors');
const apiRouter = require('./routes/api');

function createApp() {
  const app = express();
  const publicDir = path.join(__dirname, '..', 'public');

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', apiRouter);

  app.use(express.static(publicDir));

  app.get('/portal', (_req, res) => {
    res.sendFile(path.join(publicDir, 'portal.html'));
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

module.exports = { createApp };
