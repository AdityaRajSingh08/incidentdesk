import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { login, logout, me, register } from '../controllers/authController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../validators/authValidators.js';

// Slows down password guessing.
const limitAttempts = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skip: () => env.isTest,
  message: { error: { message: 'Too many attempts. Please try again in 15 minutes.', fields: {} } },
});

export const authRoutes = Router();

authRoutes.post('/register', limitAttempts, validateBody(registerSchema), register);
authRoutes.post('/login', limitAttempts, validateBody(loginSchema), login);
authRoutes.post('/logout', logout);
authRoutes.get('/me', requireAuth, me);
