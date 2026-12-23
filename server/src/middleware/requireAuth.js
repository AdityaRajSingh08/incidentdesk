import { COOKIE_NAME } from '../controllers/authController.js';
import { findUserByToken } from '../services/authService.js';
import { AppError } from '../utils/AppError.js';

export async function requireAuth(req, res, next) {
  const token = req.cookies[COOKIE_NAME];
  const user = token ? await findUserByToken(token) : null;
  if (!user) {
    throw new AppError(401, 'Please log in to continue');
  }
  req.user = user;
  next();
}
