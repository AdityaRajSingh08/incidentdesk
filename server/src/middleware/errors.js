import { AppError } from '../utils/AppError.js';

export function notFound(req, res, next) {
  next(new AppError(404, 'Route not found'));
}

// Express recognises an error handler by its four parameters, so `next` must stay.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof AppError) {
    return res.status(error.status).json({ error: { message: error.message, fields: error.fields } });
  }
  // Raised by express.json() for bodies it cannot accept.
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Request body is not valid JSON', fields: {} } });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: { message: 'Request body is too large', fields: {} } });
  }

  console.error(error);
  res.status(500).json({ error: { message: 'Something went wrong. Please try again.', fields: {} } });
}
