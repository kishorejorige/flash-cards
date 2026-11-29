import mongoose, { Schema, models, model } from "mongoose";

const CardSchema = new Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    deck: { type: String, default: "General" },
    known: { type: Boolean, default: false },

    
  },
  { timestamps: true }
);

export default models.Card || model("Card", CardSchema);
