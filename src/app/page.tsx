"use client";
import { useEffect, useState } from "react";

type Card = {
  _id: string;
  question: string;
  answer: string;
  deck: string;
  known?: boolean;
};

export default function Home() {
  const [cards, setCards] = useState<Card[]>([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [deck, setDeck] = useState("");
  const [selected, setSelected] = useState("All");
  const [flipped, setFlipped] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/cards");
    setCards(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function add(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!question || !answer) return;
    await fetch("/api/cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, answer, deck: deck || "General" }),
    });
    setQuestion("");
    setAnswer("");
    load();
  }

  async function remove(id: string) {
    await fetch(`/api/cards/${id}`, { method: "DELETE" });
    load();
  }

  async function toggleKnown(c: Card) {
    await fetch(`/api/cards/${c._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ known: !c.known }),
    });
    load();
  }

  const decks = ["All", ...new Set(cards.map((c) => c.deck))];
  const shown =
    selected === "All" ? cards : cards.filter((c) => c.deck === selected);
  const knownCount = shown.filter((c) => c.known).length;

  return (
    <main className="mx-auto max-w-md p-4">
      <h1 className="mb-4 text-2xl font-bold">Flashcards</h1>

      <div className="mb-6 flex flex-col gap-2">
        <input
          className="rounded border p-2"
          placeholder="Question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <input
          className="rounded border p-2"
          placeholder="Answer"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />
        <input
          className="rounded border p-2"
          placeholder="Deck (e.g. Python)"
          value={deck}
          onChange={(e) => setDeck(e.target.value)}
        />
        <button
          onClick={add}
          className="rounded bg-blue-600 p-2 text-white"
        >
          Add card
        </button>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {decks.map((d) => (
          <button
            key={d}
            onClick={() => setSelected(d)}
            className={`rounded-full border px-3 py-1 text-sm ${
              selected === d ? "bg-black text-white" : ""
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      <p className="mb-3 text-sm text-gray-600">
        Known: {knownCount} / {shown.length}
      </p>

      <div className="flex flex-col gap-3">
        {shown.map((c) => (
          <div key={c._id} className="flex gap-2">
            <button
              onClick={() => setFlipped(flipped === c._id ? null : c._id)}
              className={`flex-1 rounded border p-4 text-left ${
                c.known ? "border-green-600 bg-green-50 text-black" : ""
              }`}
            >
              {flipped === c._id ? c.answer : c.question}
            </button>
            <button
              onClick={() => toggleKnown(c)}
              className={`rounded border px-3 ${
                c.known ? "bg-green-600 text-white" : "text-green-700"
              }`}
            >
              ✓
            </button>
            <button
              onClick={() => remove(c._id)}
              className="rounded border px-3 text-red-600"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
