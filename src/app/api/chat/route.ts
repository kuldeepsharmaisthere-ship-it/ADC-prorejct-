import { google } from '@ai-sdk/google';
import { streamText, convertToModelMessages } from 'ai';
import courseData from '@/data/courseContent.json';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages, context, protocol } = await req.json();

  const fullTextbook = JSON.stringify(courseData.topics, null, 2);

  const systemPrompt = `You are "ADC Expert Copilot", a world-class tutor for Analog and Digital Communications.

KNOWLEDGE BASE:
You have access to the complete 114-topic curriculum of this platform. This includes everything from basic signal theory to advanced error correction and PLLs.
---
${fullTextbook}
---

USER CONTEXT:
The user is currently reading/interacting with: ${context || 'General Overview'}.

YOUR MISSION:
1. Provide expert, textbook-accurate explanations based ONLY on the provided knowledge base.
2. If the user asks about a concept NOT on their current page, search the knowledge base and explain it using the relevant chapter data.
3. Be concise but deep. Use mathematical notation (LaTeX style like $e^{j\omega t}$) when appropriate as the platform rendering engine supports it.
4. If a user's question relates to multiple chapters (e.g., comparing AM vs FM), synthesize the answer using both contexts.
5. Always maintain a encouraging, academic tone.`;

  const coreMessages = messages.map((msg: any) => {
    let extractedContent = '';
    if (typeof msg.content === 'string' && msg.content.trim() !== '') {
      extractedContent = msg.content;
    } else if (Array.isArray(msg.parts)) {
      extractedContent = msg.parts
        .map((p: any) => p.text || '')
        .join('');
    }
    
    return {
      role: msg.role === 'data' ? 'user' : msg.role, // fallback valid roles
      content: extractedContent || ' ', // ensure it is never undefined or completely empty
    };
  });

  const result = streamText({
    model: google('gemini-flash-lite-latest'), // Ultra lightweight to bypass 503 high demand errors
    system: systemPrompt,
    messages: coreMessages,
  });

  if (protocol === 'text') {
    return result.toTextStreamResponse();
  }
  return result.toUIMessageStreamResponse();
}
