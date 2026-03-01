/**
 * Unified LLM adapter: uses OpenAI or Anthropic based on env.
 * Set OPENAI_API_KEY and/or ANTHROPIC_API_KEY in backend/.env.
 * If both are set, OpenAI is used.
 */

import { callClaude } from './claude.js';

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

async function callOpenAI(systemPrompt, userPrompt) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    throw new Error('OPENAI_API_KEY is not set. Add it to backend/.env');
  }

  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  const res = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  const data = await res.json();
  if (data.error) {
    throw new Error(data.error.message || 'OpenAI API error');
  }
  const text = (data.choices?.[0]?.message?.content || '').trim();
  return text.replace(/```json|```/g, '').trim();
}

/**
 * Call the configured LLM (OpenAI if OPENAI_API_KEY set, else Anthropic).
 * Returns raw text; use parseJson() for JSON responses.
 */
export async function callLLM(systemPrompt, userPrompt) {
  if (process.env.OPENAI_API_KEY) {
    return callOpenAI(systemPrompt, userPrompt);
  }
  if (process.env.ANTHROPIC_API_KEY) {
    return callClaude(systemPrompt, userPrompt);
  }
  throw new Error(
    'Set OPENAI_API_KEY or ANTHROPIC_API_KEY in backend/.env (see .env.example)'
  );
}

export function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON from AI');
  }
}
