/**
 * POST /api/analyze-number
 * Body: { number: string }
 */

import { callLLM, parseJson } from '../lib/llm.js';

const SYSTEM = `You are Kavach, an AI fraud detection system for India. You analyze phone numbers and UPI IDs for fraud risk. Respond in strict JSON only.`;
const getPrompt = (number) => `Analyze this Indian phone number or UPI ID for fraud risk: "${number}"

Return JSON:
{
  "riskLevel": "high" | "medium" | "low",
  "riskScore": 0-100,
  "verdict": "short verdict sentence",
  "flags": [{"text": "reason", "severity": "red"|"amber"|"green"}],
  "recommendation": "what the person should do"
}`;

export async function analyzeNumberHandler(req, res) {
  try {
    const { number } = req.body || {};
    if (!number || typeof number !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid "number"' });
    }
    const text = await callLLM(SYSTEM, getPrompt(number.trim()));
    const result = parseJson(text);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Analysis failed' });
  }
}
