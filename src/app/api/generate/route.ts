import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Card from "@/models/Card";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function askGemini(model: string, key: string, prompt: string) {
  return fetch(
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
}

export async function POST(req: Request) {
  const { text, deck, count } = await req.json();

  if (typeof text !== "string" || text.trim().length < 3) {
    return NextResponse.json({ error: "Add a bit more text" }, { status: 400 });
  }
  if (text.length > 6000) {
    return NextResponse.json({ error: "Text is too long" }, { status: 400 });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "Missing API key" }, { status: 500 });
  }

  const primary = process.env.GEMINI_MODEL || "gemini-flash-latest";
  const models = [primary, "gemini-2.5-flash", "gemini-flash-lite-latest"];
  const n = Math.min(Math.max(Number(count) || 5, 1), 10);

  const prompt = `Create ${n} flashcards from the text or topic below.
Return ONLY a JSON array like [{"question":"...","answer":"..."}].
Keep questions clear and answers short (one or two sentences).

TEXT:
${text}`;

  let data = null;
  let lastStatus = 0;

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await askGemini(model, key, prompt);
      lastStatus = res.status;
      if (res.ok) {
        data = await res.json();
        break;
      }
      console.error(`Gemini ${model} failed:`, res.status, await res.text());
      if (res.status !== 503 && res.status !== 429) break; // not worth retrying
      await sleep(1500);
    }
    if (data) break;
  }

  if (!data) {
    return NextResponse.json(
      {
        error:
          lastStatus === 503 || lastStatus === 429
            ? "AI is busy right now. Please try again in a minute."
            : `Gemini request failed (${lastStatus})`,
      },
      { status: 502 }
    );
  }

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
