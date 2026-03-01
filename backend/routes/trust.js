/**
 * POST /api/trust-verdict
 * Body: { input: string }
 */

import { callLLM, parseJson } from '../lib/llm.js';

const SYSTEM = `You are Kavach's instant trust checker for Indian users. Someone is in a real situation and needs a clear, decisive verdict. Be direct and human. Respond only in strict JSON.`;
const getPrompt = (input) => `Someone in India wants to know: should they trust this?

"${input}"

Return ONLY this JSON, nothing else:
{
  "verdict": "TRUST" | "VERIFY FIRST" | "DO NOT TRUST",
  "verdictClass": "trust" | "verify" | "danger",
  "emoji": "appropriate single emoji",
  "headline": "one punchy sentence verdict under 12 words",
  "summary": "2-3 sentences explaining why in plain human language, as if talking to someone's parent",
  "reasons": [
    {"icon": "emoji", "text": "specific reason"},
    {"icon": "emoji", "text": "specific reason"},
    {"icon": "emoji", "text": "specific reason"}
  ],
  "action": "Exactly what they should do right now, in 1-2 sentences. Be specific."
}`;

export async function trustVerdictHandler(req, res) {
  try {
    const { input } = req.body || {};
    if (!input || typeof input !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid "input"' });
    }
    const text = await callLLM(SYSTEM, getPrompt(input.trim()));
    const result = parseJson(text);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Verdict failed' });
  }
}
