import { AppError } from '../utils/AppError.js';

function parse(schema, input, message) {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;

  const fields = {};
  for (const issue of result.error.issues) {
    const name = issue.path.join('.');
    if (name) fields[name] ??= issue.message;
  }
  throw new AppError(400, message, fields);
}

// Checks req.body and replaces it with the cleaned data. Unknown fields are dropped.
export function validateBody(schema) {
  return (req, res, next) => {
    req.body = parse(schema, req.body, 'Please check the highlighted fields');
    next();
  };
}

// Express 5 makes req.query read-only, so the cleaned values go in req.filters.
export function validateQuery(schema) {
  return (req, res, next) => {
    req.filters = parse(schema, req.query, 'Those filters are not valid');
    next();
  };
}
