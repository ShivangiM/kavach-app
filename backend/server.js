/**
 * Kavach backend: serves frontend and exposes /api/* for AI analysis.
 * Set OPENAI_API_KEY and/or ANTHROPIC_API_KEY in backend/.env (see .env.example).
 */

import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { analyzeNumberHandler } from './routes/analyze.js';
import { scanMessageHandler } from './routes/scan.js';
import { simulateAlertHandler } from './routes/alert.js';
import { trustVerdictHandler } from './routes/trust.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });
const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json());

// CORS: allow same origin + Chrome extension (for kavach-extension)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (origin.startsWith('chrome-extension://') || origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1'))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Static frontend (run from repo root: node backend/server.js)
const frontendDir = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendDir));

// API routes
app.get('/api/config', (req, res) => {
  const hasBackendKey = !!(process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY);
  res.json({ hasBackendKey });
});
app.post('/api/analyze-number', analyzeNumberHandler);
app.post('/api/scan-message', scanMessageHandler);
app.post('/api/simulate-alert', simulateAlertHandler);
app.post('/api/trust-verdict', trustVerdictHandler);

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

app.listen(PORT, () => {
  const hasOpenAI = !!process.env.OPENAI_API_KEY;
  const hasAnthropic = !!process.env.ANTHROPIC_API_KEY;
  const hasKey = hasOpenAI || hasAnthropic;
  console.log(`Kavach server http://localhost:${PORT}`);
  if (!hasKey) {
    console.warn('No API key set. Add OPENAI_API_KEY or ANTHROPIC_API_KEY to backend/.env (see .env.example).');
  } else if (hasOpenAI) {
    console.log('Using OpenAI.');
  } else {
    console.log('Using Anthropic.');
  }
});
