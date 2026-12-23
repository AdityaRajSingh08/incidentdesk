import mongoose from 'mongoose';
import { jsonOptions } from '../utils/jsonOptions.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Left out of query results unless a query asks for it explicitly.
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true, toJSON: jsonOptions },
);

export const User = mongoose.model('User', userSchema);
