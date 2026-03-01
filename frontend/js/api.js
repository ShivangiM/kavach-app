/**
 * API layer: talks to backend /api/* or falls back to Anthropic from browser.
 * Backend uses OPENAI_API_KEY or ANTHROPIC_API_KEY from env; frontend-only mode uses Anthropic key in the page.
 */

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

/**
 * @param {string} apiBase - e.g. '/api'
 * @param {string|null} apiKey - from UI, when not using backend
 * @returns {{ base: string, key: string|null }}
 */
export function getApiContext(apiBase, apiKey) {
  const key = (apiKey && apiKey.trim()) || null;
  return { base: apiBase.replace(/\/$/, ''), key };
}

/**
 * Call backend POST endpoint. On 4xx/5xx or network error, returns { error: string }.
 * @param {string} base - e.g. '/api'
 * @param {string} path - e.g. 'analyze-number'
 * @param {object} body
 * @returns {Promise<object>}
 */
async function backendPost(base, path, body) {
  const res = await fetch(`${base}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { error: data.error || data.message || `HTTP ${res.status}` };
  }
  return data;
}

/**
 * Call Anthropic from browser (when backend not used or no key on server).
 */
async function anthropicFromBrowser(apiKey, systemPrompt, userPrompt) {
  const res = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });
  const data = await res.json();
  if (data.error) {
    throw new Error(data.error.message || 'Anthropic API error');
  }
  const text = (data.content || []).map((c) => c.text || '').join('');
  return text.replace(/```json|```/g, '').trim();
}

/**
 * Parse JSON from model response safely.
 */
function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON from AI');
  }
}

// --- Number check ---
const NUMBER_SYSTEM = `You are Kavach, an AI fraud detection system for India. You analyze phone numbers and UPI IDs for fraud risk. Respond in strict JSON only.`;
const NUMBER_PROMPT = (input) => `Analyze this Indian phone number or UPI ID for fraud risk: "${input}"

Return JSON:
{
  "riskLevel": "high" | "medium" | "low",
  "riskScore": 0-100,
  "verdict": "short verdict sentence",
  "flags": [{"text": "reason", "severity": "red"|"amber"|"green"}],
  "recommendation": "what the person should do"
}`;

export async function analyzeNumber(apiBase, apiKey, number) {
  const { base, key } = getApiContext(apiBase, apiKey);
  if (key) {
    const text = await anthropicFromBrowser(key, NUMBER_SYSTEM, NUMBER_PROMPT(number));
    return parseJson(text);
  }
  const data = await backendPost(base, 'analyze-number', { number });
  if (data.error) throw new Error(data.error);
  return data;
}

// --- Message scan ---
const MESSAGE_SYSTEM = `You are Kavach, an AI fraud detection system for India. Analyze messages for financial fraud patterns. Respond in strict JSON only.`;
const MESSAGE_PROMPT = (input) => `Analyze this message for financial fraud patterns in the Indian context: "${input}"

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

export async function scanMessage(apiBase, apiKey, message) {
  const { base, key } = getApiContext(apiBase, apiKey);
  if (key) {
    const text = await anthropicFromBrowser(key, MESSAGE_SYSTEM, MESSAGE_PROMPT(message));
    return parseJson(text);
  }
  const data = await backendPost(base, 'scan-message', { message });
  if (data.error) throw new Error(data.error);
  return data;
}

// --- Simulate alert ---
const ALERT_SYSTEM = `You are Kavach. Generate realistic WhatsApp alert notifications for Indian family guardians. Respond in strict JSON only.`;
const ALERT_PROMPT = (member, scenario) => `Generate a realistic WhatsApp alert notification that Kavach would send to a family member's guardian when "${member}" receives a scam call/message. Scenario: ${scenario}

Return JSON:
{
  "notifTitle": "short alert title under 60 chars",
  "notifBody": "2-3 sentence alert body with specific details about the threat",
  "urgencyLevel": "high" | "medium",
  "callerNumber": "a realistic fake Indian number",
  "scamType": "type of scam",
  "action": "what the guardian should do immediately"
}`;

export async function simulateAlert(apiBase, apiKey, memberName, scenario) {
  const { base, key } = getApiContext(apiBase, apiKey);
  if (key) {
    const text = await anthropicFromBrowser(key, ALERT_SYSTEM, ALERT_PROMPT(memberName, scenario));
    return parseJson(text);
  }
  const data = await backendPost(base, 'simulate-alert', { memberName, scenario });
  if (data.error) throw new Error(data.error);
  return data;
}

// --- Trust verdict ---
const TRUST_SYSTEM = `You are Kavach's instant trust checker for Indian users. Someone is in a real situation and needs a clear, decisive verdict. Be direct and human. Respond only in strict JSON.`;
const TRUST_PROMPT = (input) => `Someone in India wants to know: should they trust this?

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

export async function getTrustVerdict(apiBase, apiKey, input) {
  const { base, key } = getApiContext(apiBase, apiKey);
  if (key) {
    const text = await anthropicFromBrowser(key, TRUST_SYSTEM, TRUST_PROMPT(input));
    return parseJson(text);
  }
  const data = await backendPost(base, 'trust-verdict', { input });
  if (data.error) throw new Error(data.error);
  return data;
}
