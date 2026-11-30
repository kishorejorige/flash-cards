# Flashcards: AI Study App

A full-stack flashcard app with an AI card generator. Create cards, group them into decks, study them one at a time, and let Gemini write cards from any topic or notes.

**Live demo:** https://flash-cards-silk-tau.vercel.app

![App screenshot](screenshots/app.png)

## Features

- Create, flip, and delete flashcards
- Group cards into decks and filter by deck
- Mark cards as known and track progress per deck
- Study mode: random unknown cards with "Got it" and "Again"
- AI generator: paste notes or type a topic and get 5 ready-made cards
- Data saved in MongoDB Atlas

## Tech stack

- Next.js 16 (App Router), React, TypeScript
- Tailwind CSS
- MongoDB Atlas with Mongoose
- Google Gemini API (server-side, with retry and model fallback)
- Deployed on Vercel

## API routes

| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/api/cards` | List all cards |
| POST | `/api/cards` | Create a card |
| PATCH | `/api/cards/[id]` | Mark a card known or unknown |
| DELETE | `/api/cards/[id]` | Delete a card |
| POST | `/api/generate` | Generate cards with AI |

## Run locally

```bash
git clone https://github.com/kishorejorige/flash-cards.git
cd flash-cards
npm install
```

Create a `.env.local` file:

```
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-flash-latest
```

Then start the dev server and open http://localhost:3000:

```bash
npm run dev
```

## Notes

- The Gemini key stays on the server and is never sent to the browser.
- The AI route retries when Google returns a temporary 503 or 429, then falls back to other models.
- This is a demo: there is no login, so anyone with the link can add and delete cards.

## What I learned

Building a full-stack app end to end: React state and effects, Next.js API routes and dynamic routes, MongoDB with Mongoose, calling an LLM API safely from the server, handling API failures, and deploying with environment variables on Vercel. Built entirely on an Android phone using proot Ubuntu.
