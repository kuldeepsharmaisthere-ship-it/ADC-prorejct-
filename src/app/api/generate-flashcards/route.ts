import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { topicTitle, topicTheory } = await req.json();

    const result = await generateObject({
      model: google('gemini-flash-lite-latest'),
      system: `You are an expert university professor creating a quick-review flashcard deck for Analog and Digital Communications.
Create exactly 5 concise flashcards summarizing the absolute most critical concepts, mathematical formulas, or definitions from the provided topic theory.
Keep the "front" of the card very short (a question or core term).
Keep the "back" of the card concise, readable, and direct. Use mathematical notations where appropriate.`,
      prompt: `Topic: ${topicTitle}\n\nTheory Context: ${topicTheory?.substring(0, 1500)}`,
      schema: z.object({
        flashcards: z.array(z.object({
          id: z.number(),
          front: z.string().describe("The term, formula name, or question on the front of the flashcard."),
          back: z.string().describe("The concise definition, formula, or answer on the back of the flashcard.")
        })).length(5)
      })
    });

    return Response.json(result.object);
  } catch (error: any) {
    console.error("Flashcard Generation Error: ", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
