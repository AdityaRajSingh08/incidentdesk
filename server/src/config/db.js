import mongoose from 'mongoose';
import { Incident } from '../models/Incident.js';
import { User } from '../models/User.js';

export async function connectDatabase(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  // Wait for the indexes, so duplicate emails are blocked from the first request.
  await Promise.all([User.init(), Incident.init()]);
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
