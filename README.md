# Kavach — Family Fraud Shield

AI-powered fraud detection for Indian families: number check, message scan, family alerts, and “Should I trust this?” verdicts.

## Project structure

```
kavach-app/
├── frontend/           # Static web app
│   ├── index.html      # Single page shell
│   ├── css/
│   │   └── main.css    # All styles
│   └── js/
│       ├── config.js   # API base URL, feature flags
│       ├── api.js      # Backend / Anthropic API layer
│       └── app.js      # Tabs, samples, modals, event handlers
├── backend/            # Node + Express server
│   ├── server.js       # Serves frontend + /api/* routes
│   ├── .env.example   # Copy to .env and add OPENAI_API_KEY and/or ANTHROPIC_API_KEY
│   ├── .env            # Your secrets (git-ignored)
│   ├── lib/
│   │   ├── claude.js   # Anthropic client
│   │   └── llm.js      # Unified adapter (OpenAI or Anthropic)
│   └── routes/
│       ├── analyze.js  # POST /api/analyze-number
│       ├── scan.js     # POST /api/scan-message
│       ├── alert.js    # POST /api/simulate-alert
│       └── trust.js    # POST /api/trust-verdict
├── package.json
└── README.md
```

## Run the app

### Option 1: With backend (recommended)

1. **Install dependencies** (from repo root):

   ```bash
   cd kavach-app && npm install
   ```

2. **Set your API key** (use one or both; if both are set, OpenAI is used):

   ```bash
   cp backend/.env.example backend/.env
   # Edit backend/.env and set:
   #   OPENAI_API_KEY=sk-...        # for OpenAI (e.g. GPT-4o-mini)
   #   ANTHROPIC_API_KEY=sk-ant-... # for Anthropic (Claude)
   ```

3. **Start the server**:

   ```bash
   npm start
   ```

4. Open **http://localhost:3000** (or the port you set in `backend/.env` as `PORT`, e.g. **http://localhost:8080**). You do **not** need to enter the API key in the browser; the backend uses the key from `.env`. The server uses **OpenAI** if `OPENAI_API_KEY` is set, otherwise **Anthropic**.

### Option 2: Frontend only (no backend)

- Open `frontend/index.html` in a browser (or use any static server for `frontend/`).
- Enter your **Anthropic API key** in the page. Requests go directly from the browser to Anthropic.
- For production, prefer Option 1 so the key stays on the server.

## Chrome extension

A browser extension lets you **check selected text** on any webpage with Kavach (right‑click → “Check with Kavach” or use the toolbar popup).

1. **Start the Kavach backend** (e.g. `npm start`, often on port 8080).
2. **Load the extension:** Open Chrome → **chrome://extensions** → turn on **Developer mode** → **Load unpacked** → select the **`kavach-extension`** folder.
3. Set **Backend URL** in the extension popup (e.g. `http://localhost:8080`), then select text on any page and click **Check selection** or right‑click → **Check with Kavach**.

See **`kavach-extension/README.md`** for detailed steps and troubleshooting.

## Backend API (for your own clients or extensions)

All endpoints expect `Content-Type: application/json` and return JSON.

| Method | Path | Body | Description |
|--------|------|------|-------------|
| POST | `/api/analyze-number` | `{ "number": "string" }` | Fraud risk for phone/UPI ID |
| POST | `/api/scan-message` | `{ "message": "string" }` | Fraud patterns in a message |
| POST | `/api/simulate-alert` | `{ "memberName": "string", "scenario": "string" }` | Guardian alert payload |
| POST | `/api/trust-verdict` | `{ "input": "string" }` | “Should I trust this?” verdict |

Add auth, rate limits, logging, or a DB in `backend/` and in the route handlers as needed.

## Tech stack

- **Frontend:** Vanilla HTML/CSS/JS (ES modules), no build step.
- **Backend:** Node 18+, Express, `dotenv`. AI via **OpenAI** (optional) or **Anthropic** (Claude); set `OPENAI_API_KEY` and/or `ANTHROPIC_API_KEY` in `backend/.env`.

## License

Use as you like for the hackathon / project.
