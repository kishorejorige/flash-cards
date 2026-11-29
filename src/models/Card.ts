import mongoose, { Schema, models, model } from "mongoose";

const CardSchema = new Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    deck: { type: String, default: "General" },
  },
  { timestamps: true }
);

export default models.Card || model("Card", CardSchema);
