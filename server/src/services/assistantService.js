import Anthropic from '@anthropic-ai/sdk';
import { readFileSync } from 'node:fs';
import { findQuickAnswer } from '../assistant/quickAnswers.js';
import { AppError } from '../utils/AppError.js';

const MODEL = 'claude-opus-5-6';
const helpGuide = readFileSync(new URL('../assistant/help-guide.md', import.meta.url), 'utf8');

const SYSTEM_PROMPT = `You are the help assistant inside IncidentDesk, an incident tracking app. You answer questions about how to use IncidentDesk.

<help_guide>
${helpGuide}
</help_guide>

- Base answers about IncidentDesk only on the help guide. If it does not cover something, say you are not sure instead of guessing.
- You cannot see or change incidents, accounts or any other data. When someone asks you to do something, explain how they can do it themselves.
- If a question is not about IncidentDesk, say briefly that you can only help with this app.
- Keep answers short: usually one to three sentences, or a short numbered list for steps.
- Write plain text without Markdown, because the chat window shows it exactly as written.
- Reply in the language the person used, but keep button and page names in English as they appear on screen.`;

// Claude is paid and optional. Without it, questions get ready-made answers instead.
export function usesAI() {
  return Boolean(process.env.ANTHROPIC_API_KEY) || process.env.ASSISTANT_ENABLED === 'true';
}

let client;
function getClient() {
  // Finds the API key, or an `ant auth login` sign-in, by itself.
  client ??= new Anthropic({ timeout: 30_000, maxRetries: 1 });
  return client;
}

export async function askAssistant(messages) {
  if (!usesAI()) return findQuickAnswer(messages.at(-1).content);

  let response;
  try {
    response = await getClient().beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      output_config: { effort: 'low' }, // short help answers need little thinking
      system: SYSTEM_PROMPT,
      messages,
      // If the model's safety check wrongly declines a question, another model answers it.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      throw new AppError(503, 'The help assistant is busy. Please try again in a minute.');
    }
    if (error instanceof Anthropic.AnthropicError) {
      // The details, such as a wrong key or no credit, are for the server log only.
      console.error('Help assistant failed:', error.status ?? '', error.message);
      throw new AppError(503, 'The help assistant is not available right now. Please try again later.');
    }
    throw error;
  }

  if (response.stop_reason === 'refusal') {
    return 'Sorry, I cannot help with that. I can answer questions about using IncidentDesk.';
  }
  const reply = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
    .trim();
  if (!reply) {
    throw new AppError(503, 'The help assistant could not answer. Please try asking another way.');
  }
  return reply;
}
