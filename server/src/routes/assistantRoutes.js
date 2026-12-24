import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { validateBody } from '../middleware/validate.js';
import { askAssistant, usesAI } from '../services/assistantService.js';
import { askSchema } from '../validators/assistantValidators.js';

// With Claude, every question costs money, so each person has a limit.
const limitQuestions = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  keyGenerator: (req) => req.user.id,
  message: { error: { message: 'You have asked a lot of questions. Please try again in 10 minutes.', fields: {} } },
});

export const assistantRoutes = Router();

assistantRoutes.get('/', (req, res) => res.json({ ai: usesAI() }));
assistantRoutes.post('/', validateBody(askSchema), limitQuestions, async (req, res) => {
  res.json({ reply: await askAssistant(req.body.messages) });
});
