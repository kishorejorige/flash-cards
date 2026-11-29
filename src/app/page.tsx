"use client";
import Generator from "@/components/Generator";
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
  const [studying, setStudying] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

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

  async function setKnown(id: string, known: boolean) {
    await fetch(`/api/cards/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ known }),
    });
    await load();
  }

  const decks = ["All", ...new Set(cards.map((c) => c.deck))];
  const shown =
    selected === "All" ? cards : cards.filter((c) => c.deck === selected);
  const knownCount = shown.filter((c) => c.known).length;

  // Study mode: cards in this deck that are not known yet
  const pool = shown.filter((c) => !c.known);
  const current = pool.find((c) => c._id === currentId) ?? null;

  function pickNext(excludeId?: string, allowSame = false) {
    const options = pool.filter((c) => c._id !== excludeId);
    const list = options.length ? options : allowSame ? pool : [];
    setRevealed(false);
    if (!list.length) {
      setCurrentId(null);
      return;
    }
    setCurrentId(list[Math.floor(Math.random() * list.length)]._id);
  }

  function startStudy() {
    setStudying(true);
    pickNext(undefined, true);
  }

  async function gotIt(c: Card) {
    await setKnown(c._id, true);
    pickNext(c._id);
  }

  function again(c: Card) {
    pickNext(c._id, true);
  }

  // ---------- Study view ----------
  if (studying) {
    return (
      <main className="mx-auto max-w-md p-4">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Study</h1>
          <button
            onClick={() => setStudying(false)}
            className="rounded border px-3 py-1 text-sm"
          >
            Back
          </button>
        </div>

        <p className="mb-3 text-sm text-gray-600">
          Deck: {selected} · {pool.length} left to learn
        </p>

        {current ? (
          <>
            <button
              onClick={() => setRevealed(!revealed)}
              className="mb-4 flex min-h-48 w-full items-center justify-center rounded border p-6 text-center text-xl"
            >
              {revealed ? current.answer : current.question}
            </button>
            <p className="mb-4 text-center text-sm text-gray-500">
              {revealed ? "Tap to see the question" : "Tap to see the answer"}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => again(current)}
                className="flex-1 rounded border p-3"
              >
                Again
              </button>
              <button
                onClick={() => gotIt(current)}
                className="flex-1 rounded bg-green-600 p-3 text-white"
              >
                Got it
              </button>
            </div>
          </>
        ) : (
          <div className="rounded border p-6 text-center">
            <p className="mb-3 text-lg">
              {pool.length === 0
                ? "All cards in this deck are known. 🎉"
                : "Ready to study?"}
            </p>
            {pool.length > 0 && (
              <button
                onClick={() => pickNext(undefined, true)}
                className="rounded bg-blue-600 px-4 py-2 text-white"
              >
                Show a card
              </button>
            )}
          </div>
        )}
      </main>
    );
  }

  // ---------- Normal view ----------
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
      
      <Generator deck={selected} onDone={load} />
      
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

      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Known: {knownCount} / {shown.length}
        </p>
        <button
          onClick={startStudy}
          className="rounded bg-purple-600 px-4 py-1 text-sm text-white"
        >
          Study
        </button>
      </div>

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
              onClick={() => setKnown(c._id, !c.known)}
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

