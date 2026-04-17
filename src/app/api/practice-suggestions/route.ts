import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';

export const maxDuration = 45;

export async function POST(req: Request) {
  try {
    const { topicTitle, score, total, questions, answers } = await req.json();

    // Map questions to a summarized format for the AI to understand what matched and missed.
    const performanceLog = questions.map((q: any) => {
      const userAnswerIdx = answers[q.id];
      const selectedStr = userAnswerIdx !== undefined ? q.options[userAnswerIdx] : "Attempt Skipped";
      const correctStr = q.options[q.correct];
      const isCorrect = userAnswerIdx === q.correct;

      return `Question: ${q.question}
Correct Answer: ${correctStr}
Student Selected: ${selectedStr}
Was Correct: ${isCorrect}
`;
    }).join('\n');

    const result = await generateObject({
      model: google('gemini-flash-lite-latest'),
      system: `You are an expert, encouraging university tutor analyzing a student's quiz performance on an Analog and Digital Circuits topic. 
You will receive the topic name, the exact questions, what the student answered versus the correct answer, and their total score.
Critique their performance intelligently. Identify specific patterns in their wrong answers (e.g. "You seem to confuse modulation index with carrier frequency bounds").
Return your analysis strictly wrapped in the requested JSON fields.`,
      prompt: `Topic: ${topicTitle}
Score: ${score}/${total}

Performance Breakdown:
${performanceLog}`,
      schema: z.object({
        analysis: z.string().describe("2-3 sentences evaluating their overall understanding of the topics tested."),
        positives: z.string().describe("1-2 sentences highlighting exactly what they correctly understood or their core strength in this quiz."),
        nextSteps: z.array(z.string()).describe("A list of 2-4 highly specific concepts or sub-topics they need to review based on what they got wrong. If 100%, suggest an advanced topic extension.")
      })
    });

    return Response.json(result.object);
  } catch (error: any) {
    console.error("Practice Suggestions Error: ", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
