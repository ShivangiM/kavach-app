/**
 * Shared Anthropic client for backend routes.
 * Requires ANTHROPIC_API_KEY in env.
 */

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

export async function callClaude(systemPrompt, userPrompt) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    throw new Error('ANTHROPIC_API_KEY is not set. Add it to backend/.env');
  }

  const res = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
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

export function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON from AI');
  }
}
