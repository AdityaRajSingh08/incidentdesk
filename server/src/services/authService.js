import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

const SALT_ROUNDS = env.isTest ? 4 : 12;
const MONGO_DUPLICATE_KEY = 11000;
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

// Compared against when the email is unknown, so both login failures take similar time.
const dummyHash = bcrypt.hashSync('no-such-user', SALT_ROUNDS);

export async function registerUser({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    return await User.create({ name, email, passwordHash });
  } catch (error) {
    // The unique index decides, which stays correct if two requests arrive together.
    if (error.code === MONGO_DUPLICATE_KEY) {
      throw new AppError(409, 'An account with this email already exists', {
        email: 'This email is already registered',
      });
    }
    throw error;
  }
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);
  if (!user || !passwordMatches) {
    throw new AppError(401, 'Incorrect email or password');
  }
  return user;
}

export function createToken(user) {
  return jwt.sign({}, env.jwtSecret, { subject: user.id, expiresIn: SESSION_SECONDS });
}

// Returns the user for a valid token, or null.
export async function findUserByToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
  return User.findById(payload.sub);
}
