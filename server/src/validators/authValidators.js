import { z } from 'zod';

// bcrypt only uses the first 72 bytes, so longer passwords are rejected.
const BCRYPT_MAX_BYTES = 72;

const email = z.string('Email is required').trim().toLowerCase().pipe(z.email('Enter a valid email address'));

export const registerSchema = z.object({
  name: z
    .string('Name is required')
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(60, 'Name must be 60 characters or fewer'),
  email,
  password: z
    .string('Password is required')
    .min(8, 'Password must be at least 8 characters')
    .refine((value) => Buffer.byteLength(value) <= BCRYPT_MAX_BYTES, 'Password is too long'),
});

export const loginSchema = z.object({
  email,
  password: z.string('Password is required').min(1, 'Password is required'),
});
