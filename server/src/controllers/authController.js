import { env } from '../config/env.js';
import { SESSION_SECONDS, createToken, loginUser, registerUser } from '../services/authService.js';

export const COOKIE_NAME = 'token';

const cookieOptions = {
  httpOnly: true, // page scripts cannot read the token
  sameSite: 'lax', // other sites cannot send it with POST, PATCH or DELETE
  secure: env.isProduction,
};

function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

function startSession(res, user) {
  res.cookie(COOKIE_NAME, createToken(user), { ...cookieOptions, maxAge: SESSION_SECONDS * 1000 });
}

// Express 5 passes rejected promises to the error handler, so no try/catch is needed here.
export async function register(req, res) {
  const user = await registerUser(req.body);
  startSession(res, user);
  res.status(201).json({ user: toPublicUser(user) });
}

export async function login(req, res) {
  const user = await loginUser(req.body);
  startSession(res, user);
  res.json({ user: toPublicUser(user) });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.status(204).end();
}

export function me(req, res) {
  res.json({ user: toPublicUser(req.user) });
}
