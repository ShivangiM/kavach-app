# Kavach Chrome Extension

Check selected text on any webpage with Kavach’s “Should I trust this?” API. Uses your local Kavach backend (or the URL you set).

## Prerequisites

- **Kavach backend** must be running (e.g. `npm start` from the app root) with an API key in `backend/.env`. Default URL: `http://localhost:8080` (change in popup if you use another port).

## How to load the extension (developer / unpacked)

1. Open Chrome and go to **chrome://extensions/**.
2. Turn **Developer mode** on (top-right).
3. Click **Load unpacked**.
4. Choose the **`kavach-extension`** folder (the one that contains `manifest.json`).
5. The extension should appear in the toolbar (shield/puzzle icon). If you see errors, check that all files are present (popup, background.js, content.js/css, icons).

## How to test

### 1. Backend must be running

From the Kavach app root:

```bash
npm start
```

Use the port shown (e.g. 8080). Ensure `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` is set in `backend/.env`.

### 2. Set the backend URL in the extension

1. Click the extension icon in the toolbar.
2. In **Backend URL**, set the URL where Kavach is running (e.g. `http://localhost:8080`). It’s saved automatically.

### 3. Check selection from the popup

1. Open any webpage (e.g. a news article or a page with a phone number or message).
2. **Select some text** (e.g. a suspicious message or number).
3. Click the **Kavach extension icon** in the toolbar.
4. The popup shows the selected text. Click **“Check selection”**.
5. The verdict (and headline/action) from Kavach should appear in the popup. If you see “Could not reach Kavach backend”, confirm the backend is running and the URL in the popup is correct.

### 4. Check selection from the context menu

1. On any page, **select text**.
2. **Right‑click** the selection.
3. Choose **“Check with Kavach”**.
4. A toast at the bottom of the page shows the verdict (or an error if the backend isn’t reachable).

## Troubleshooting

- **“Could not reach Kavach backend”**  
  Backend not running or wrong URL. Start the app with `npm start` and set **Backend URL** in the popup to that URL (e.g. `http://localhost:8080`).

- **CORS / network errors**  
  The Kavach server allows requests from `chrome-extension://` and localhost. If you use a different origin, you may need to allow it in the backend CORS logic.

- **No verdict / empty response**  
  Ensure `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` is set in `backend/.env`. Check the terminal where `npm start` is running for errors.

- **Extension won’t load**  
  Confirm all files exist: `manifest.json`, `popup/popup.html`, `popup/popup.js`, `popup/popup.css`, `background.js`, `content.js`, `content.css`, `icons/icon16.png`, `icons/icon48.png`, `icons/icon128.png`.

## Files

- `manifest.json` – Extension config and permissions.
- `popup/` – Toolbar popup (Backend URL, selected text, “Check selection” button).
- `background.js` – Context menu “Check with Kavach” and toast on the page.
- `content.js` / `content.css` – Injected into pages (used for toast styling).
- `icons/` – Toolbar icons (16, 48, 128).
