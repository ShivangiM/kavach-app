/**
 * Frontend config: API base URL for backend.
 * When running with backend (npm start), use relative /api.
 * Override in one place if you deploy backend elsewhere.
 */
export const config = {
  apiBase: '/api',
  useBackend: true, // Set false to force client-side Anthropic calls (requires API key in UI)
};
