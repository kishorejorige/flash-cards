"use client";
import { useState } from "react";

export default function Generator({
  deck,
  onDone,
}: {
  deck: string;
  onDone: () => void;
}) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        deck: deck === "All" ? "General" : deck,
        count: 5,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Something went wrong");
      return;
    }
    setText("");
    onDone();
  }

  return (
    <div className="mb-6 flex flex-col gap-2 rounded border p-3">
      <p className="text-sm font-semibold">✨ Generate cards with AI</p>
      <textarea
        className="rounded border p-2"
        rows={4}
        placeholder="Paste notes or type a topic (e.g. Docker basics)"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button
        onClick={generate}
        disabled={loading}
        className="rounded bg-purple-600 p-2 text-white disabled:opacity-50"
      >
        {loading ? "Generating..." : "Generate 5 cards"}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

