import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Card from "@/models/Card";

export async function GET() {
  await connectDB();
  const cards = await Card.find().sort({ createdAt: -1 });
  return NextResponse.json(cards);
}

export async function POST(req: Request) {
  const { question, answer, deck } = await req.json();
  if (!question || !answer) {
    return NextResponse.json(
      { error: "question and answer are required" },
      { status: 400 }
    );
  }
  await connectDB();
  const card = await Card.create({ question, answer, deck });
  return NextResponse.json(card, { status: 201 });
}
