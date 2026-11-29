# Flashcards

A full-stack flashcard study app. Create cards, group them into decks, tap to flip between question and answer, and delete cards you no longer need.

## Stack

- Next.js 16 (App Router) and React
- TypeScript and Tailwind CSS
- MongoDB Atlas with Mongoose
- REST API routes: `GET` and `POST /api/cards`, `DELETE /api/cards/[id]`

## Run locally

1. Install dependencies: `npm install`
2. Create `.env.local` with your MongoDB connection string:
   `MONGODB_URI=mongodb+srv://USER:PASSWORD@HOST/flashcards`
3. Start the dev server: `npm run dev`
4. Open http://localhost:3000

## Features

- Add cards with a question, answer, and deck
- Filter cards by deck
- Flip cards to reveal the answer
- Delete cards
- Data stored in MongoDB Atlas

## What I learned

Client components and state in React, dynamic API routes in Next.js, and connecting a Node.js app to MongoDB with Mongoose.
