import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { topicTitle, topicTheory } = await req.json();

    const result = await generateObject({
      model: google('gemini-flash-lite-latest'),
      system: `You are an expert university professor creating practice quizzes for a course on Analog and Digital Communications. 
Generate exactly 4 multiple-choice questions based STRICTLY on the provided theory. 
Ensure the questions test deep intuition, math, and concepts rather than just rote memorization.
The 'correct' field must be an integer between 0 and 3 corresponding to the correct string in the 'options' array.`,
      prompt: `Topic: ${topicTitle}\n\nTheory Context: ${topicTheory?.substring(0, 1500)}`,
      schema: z.object({
        questions: z.array(z.object({
          id: z.number(),
          question: z.string().describe("The question text."),
          options: z.array(z.string()).length(4).describe("Exactly 4 multiple choice options."),
          correct: z.number().min(0).max(3).describe("The 0-based index of the correct option."),
          explanation: z.string().describe("A concise explanation of why the answer is correct.")
        }))
      })
    });

    return Response.json(result.object);
  } catch (error: any) {
    console.error("Quiz Generation Error: ", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
