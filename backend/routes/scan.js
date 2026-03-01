/**
 * POST /api/scan-message
 * Body: { message: string }
 */

import { callLLM, parseJson } from '../lib/llm.js';

const SYSTEM = `You are Kavach, an AI fraud detection system for India. Analyze messages for financial fraud patterns. Respond in strict JSON only.`;
const getPrompt = (message) => `Analyze this message for financial fraud patterns in the Indian context: "${message}"

Return JSON:
{
  "riskLevel": "high" | "medium" | "low",
  "riskScore": 0-100,
  "fraudType": "type of scam e.g. KYC fraud, lottery scam",
  "verdict": "short verdict",
  "flags": [{"text": "specific red flag found in message", "severity": "red"|"amber"|"green"}],
  "psychologyUsed": "what psychological trick is being used",
  "recommendation": "what to do now"
}`;

export async function scanMessageHandler(req, res) {
  try {
    const { message } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid "message"' });
    }
    const text = await callLLM(SYSTEM, getPrompt(message.trim()));
    const result = parseJson(text);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Scan failed' });
  }
}
