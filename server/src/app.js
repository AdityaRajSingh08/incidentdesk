import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { errorHandler, notFound } from './middleware/errors.js';
import { requireAuth } from './middleware/requireAuth.js';
import { validateQuery } from './middleware/validate.js';
import { User } from './models/User.js';
import { assistantRoutes } from './routes/assistantRoutes.js';
import { authRoutes } from './routes/authRoutes.js';
import { incidentRoutes } from './routes/incidentRoutes.js';
import { getStats } from './services/statsService.js';
import { statsSchema } from './validators/incidentValidators.js';

// Kept separate from server.js so tests can use the app without opening a port.
export const app = express();

app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);

// Everything below needs a login.
app.use('/api', requireAuth);
app.use('/api/incidents', incidentRoutes);
app.use('/api/assistant', assistantRoutes);
app.get('/api/stats', validateQuery(statsSchema), async (req, res) => {
  res.json(await getStats(req.filters));
});
app.get('/api/users', async (req, res) => {
  res.json({ users: await User.find().select('name').sort('name') });
});

app.use(notFound);
app.use(errorHandler);
