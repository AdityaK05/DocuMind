import Groq from 'groq-sdk';
import { setting } from '../config';

let groq: Groq | undefined;

export async function generateAnswer(query: string, context: string): Promise<string> {
  groq ??= new Groq({ apiKey: setting('GROQ_API_KEY') });
  const prompt = `You are a helpful assistant. Answer the user's question based ONLY on the provided context. If you cannot answer it from the context, say "I don't have enough information to answer this."\n\nContext:\n${context}\n\nQuestion: ${query}`;

  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
    model: 'llama-3.1-8b-instant',
  });

  return completion.choices[0]?.message?.content || 'Sorry, I could not generate an answer.';
}
