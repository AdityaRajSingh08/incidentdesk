import { z } from 'zod';

export const MAX_QUESTION_LENGTH = 500;
const MAX_MESSAGES = 11;

const userMessage = z.object({
  role: z.literal('user'),
  content: z
    .string()
    .trim()
    .min(1, 'Type a question first')
    .max(MAX_QUESTION_LENGTH, `Keep questions under ${MAX_QUESTION_LENGTH} characters`),
});
const assistantMessage = z.object({
  role: z.literal('assistant'),
  content: z.string().trim().min(1).max(20000),
});

// The browser sends the recent conversation, because the server does not store it.
export const askSchema = z.object({
  messages: z
    .array(z.discriminatedUnion('role', [userMessage, assistantMessage]))
    .min(1, 'Type a question first')
    .max(MAX_MESSAGES)
    .refine(
      (messages) => messages.every((m, i) => m.role === (i % 2 === 0 ? 'user' : 'assistant')) && messages.length % 2 === 1,
      'The conversation must alternate and end with a question',
    ),
});
