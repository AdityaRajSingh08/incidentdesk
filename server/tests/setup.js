import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { Incident } from '../src/models/Incident.js';
import { User } from '../src/models/User.js';

beforeAll(async () => {
  await connectDatabase(env.mongoUri);
  // These tests delete data, so refuse to run against any other database.
  if (!mongoose.connection.name.endsWith('_test')) {
    throw new Error(`Refusing to run tests on database "${mongoose.connection.name}"`);
  }
});

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Incident.deleteMany({})]);
});

afterAll(disconnectDatabase);
