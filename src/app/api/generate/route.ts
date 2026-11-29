import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Card from "@/models/Card";

export async function POST(req: Request) {
  const { text, deck, count } = await req.json();

  if (typeof text !== "string" || text.trim().length < 10) {
    return NextResponse.json({ error: "Add a bit more text" }, { status: 400 });
  }
  if (text.length > 6000) {
    return NextResponse.json({ error: "Text is too long" }, { status: 400 });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "Missing API key" }, { status: 500 });
  }
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const n = Math.min(Math.max(Number(count) || 5, 1), 10);

  const prompt = `Create ${n} flashcards from the text or topic below.
Return ONLY a JSON array like [{"question":"...","answer":"..."}].
Keep questions clear and answers short (one or two sentences).

TEXT:
${text}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );

  if (!res.ok) {
    return NextResponse.json(
      { error: `Gemini request failed (${res.status})` },
      { status: 502 }
    );
  }

  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]";

  let items: { question?: string; answer?: string }[] = [];
  try {
    items = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Could not read AI reply" }, { status: 502 });
  }

  const valid = items
    .filter((i) => i.question && i.answer)
    .slice(0, n)
    .map((i) => ({
      question: i.question,
      answer: i.answer,
      deck: deck || "General",
    }));

  if (!valid.length) {
    return NextResponse.json({ error: "No cards generated" }, { status: 502 });
  }

  await connectDB();
  const created = await Card.insertMany(valid);
  return NextResponse.json(created, { status: 201 });
}

