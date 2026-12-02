# Kavach — Family Fraud Shield

Kavach helps families spot financial scams in suspicious phone numbers, UPI IDs, and messages. It can also generate family alerts and a quick “Should I trust this?” verdict.

> **Project note:** Vibe-coded in March 2026.

## Screenshots

### Home and number check

![Kavach home screen with the number check form](docs/screenshots/kavach-home.png)

### Example number check result

![Example fraud risk result for a suspicious UPI ID](docs/screenshots/number-check-result.png)

## Run locally

### Requirements

- Node.js 18 or newer
- npm
- An OpenAI API key or Anthropic API key to run AI-powered checks

### 1. Install dependencies

Run these commands from the repository root:

```bash
npm install
```

### 2. Configure an AI provider

Create your local environment file:

```bash
cp backend/.env.example backend/.env
```

If `backend/.env` already exists, edit it instead of copying over it.

Open `backend/.env` and add **one** provider key:

```env
OPENAI_API_KEY=your-openai-api-key
```

Or use Anthropic:

```env
ANTHROPIC_API_KEY=your-anthropic-api-key
```

The backend uses OpenAI if both keys are set. Keep your key in `backend/.env`; do not put it in frontend code or commit it to Git. Make sure the key is active and its provider account can make API requests.

### 3. Start the app

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000). Keep the terminal running while you use the app. The server prints which provider it detected when it starts.

If port 3000 is already in use, start the app on port 3001 instead:

```bash
PORT=3001 npm start
```

Then open [http://localhost:3001](http://localhost:3001).

### 4. Try a check

Choose **Number Check**, **Message Scan**, or **Family Alert**. Use one of the sample buttons or enter your own example, then run the check. AI-powered actions require a configured API key and a working connection to its provider.

## Features

- **Number Check:** assess a phone number or UPI ID for fraud signals.
- **Message Scan:** inspect suspicious SMS or WhatsApp text.
- **Family Alert:** preview a guardian notification for a selected family member.
- **Trust Check:** get a direct verdict on a suspicious situation.
- **Chrome extension:** check selected text on a webpage with Kavach. See [`kavach-extension/README.md`](kavach-extension/README.md) for setup.

## Project structure

```text
frontend/             Static web app (HTML, CSS, and JavaScript)
backend/              Express server and AI-backed API routes
kavach-extension/     Chrome extension
docs/screenshots/     README screenshots
```

## Backend API

All endpoints accept JSON and return JSON.

| Method | Path | Body | Description |
|---|---|---|---|
| `POST` | `/api/analyze-number` | `{ "number": "string" }` | Analyze a phone number or UPI ID |
| `POST` | `/api/scan-message` | `{ "message": "string" }` | Scan a message for fraud patterns |
| `POST` | `/api/simulate-alert` | `{ "memberName": "string", "scenario": "string" }` | Generate a guardian alert |
| `POST` | `/api/trust-verdict` | `{ "input": "string" }` | Return a “Should I trust this?” verdict |

## Tech stack

- **Frontend:** Vanilla HTML, CSS, and JavaScript; no build step.
- **Backend:** Node.js, Express, and `dotenv`.
- **AI providers:** OpenAI or Anthropic.

## License

This project is licensed under the MIT License. See [`LICENSE`](LICENSE) for the full text.
