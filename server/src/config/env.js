const isTest = process.env.NODE_ENV === 'test';

// Tests always use their own database and never read the development one.
const testDefaults = {
  MONGODB_URI: process.env.MONGODB_URI_TEST ?? 'mongodb://127.0.0.1:27017/incidentdesk_test',
  JWT_SECRET: 'test-only-secret-that-is-long-enough-to-pass',
};

function required(name) {
  const value = isTest ? testDefaults[name] : process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. See server/.env.example.`);
  }
  return value;
}

export const env = {
  isTest,
  isProduction: process.env.NODE_ENV === 'production',
  // Hosting services set PORT. API_PORT wins locally, where other tools may set PORT too.
  port: Number(process.env.API_PORT ?? process.env.PORT ?? 5000),
  host: process.env.HOST ?? '0.0.0.0',
  mongoUri: required('MONGODB_URI'),
  jwtSecret: required('JWT_SECRET'),
};

if (env.jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long.');
}
