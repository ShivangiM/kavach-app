/**
 * POST /api/simulate-alert
 * Body: { memberName: string, scenario: string }
 */

import { callLLM, parseJson } from '../lib/llm.js';

const SYSTEM = `You are Kavach. Generate realistic WhatsApp alert notifications for Indian family guardians. Respond in strict JSON only.`;
const getPrompt = (memberName, scenario) => `Generate a realistic WhatsApp alert notification that Kavach would send to a family member's guardian when "${memberName}" receives a scam call/message. Scenario: ${scenario}

Return JSON:
{
  "notifTitle": "short alert title under 60 chars",
  "notifBody": "2-3 sentence alert body with specific details about the threat",
  "urgencyLevel": "high" | "medium",
  "callerNumber": "a realistic fake Indian number",
  "scamType": "type of scam",
  "action": "what the guardian should do immediately"
}`;

export async function simulateAlertHandler(req, res) {
  try {
    const { memberName, scenario } = req.body || {};
    if (!memberName || typeof memberName !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid "memberName"' });
    }
    const scenarioText = typeof scenario === 'string' ? scenario : 'KYC fraud call from fake bank officer';
    const text = await callLLM(SYSTEM, getPrompt(memberName.trim(), scenarioText));
    const result = parseJson(text);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Alert generation failed' });
  }
}
