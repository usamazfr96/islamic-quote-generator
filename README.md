# 🕌 Aqwaal — Islamic Quotes Generator

A full-stack app that generates unique Islamic quotes/Aqwaal daily with very low duplicate probability.

## Project Structure

```
islamic-quotes/
├── backend/          ← Node.js + Express + Anthropic API
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/         ← React + Vite
    ├── src/
    │   ├── main.jsx
    │   └── App.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## Setup

### 1. Backend

```bash
cd backend
npm install

# Copy the env file and add your Anthropic API key
cp .env.example .env
# Edit .env and set: ANTHROPIC_API_KEY=sk-ant-...

npm run dev
# Runs on http://localhost:3001
```

Get your API key at: https://console.anthropic.com

### 2. Frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

## Features

- ✦ AI-generated Islamic quotes with Arabic text, transliteration & translation
- ✦ 15 thematic categories (Sabr, Tawakkul, Piety, etc.)
- ✦ Persistent quote history (stored in `backend/quote_history.json`)
- ✦ Duplicate prevention — last 40 quotes sent as context to AI
- ✦ Daily quote caching — revisiting shows today's quote instantly
- ✦ Full history panel with date stamps & quick-view

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/quote` | Generate a new quote `{ category?: string }` |
| GET | `/api/history` | Fetch all quote history |
| GET | `/api/daily` | Get today's first quote |
| DELETE | `/api/history` | Clear all history |
