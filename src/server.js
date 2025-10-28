import express from 'express';
import handler from './index.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON bodies
app.use(express.json({ limit: '10mb' }));

// Simple root route for health checks
app.get('/', (req, res) => {
  res.send('WhatsApp bot webhook server is running');
});

// Mount the existing webhook handler from src/index.js
// It expects (req, res) and supports GET for verification and POST for messages
app.all('/webhook', (req, res) => {
  // Delegate to the exported handler
    return handler(req, res);
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
