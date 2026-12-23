export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

// Called when the server says the login has expired.
let onSessionEnded = () => {};
export function setSessionEndedHandler(handler) {
  onSessionEnded = handler;
}

// Every request to the backend goes through here, so errors always look the same.
export async function api(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.');
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    if (response.status === 401 && !path.startsWith('/auth/')) onSessionEnded();
    throw new ApiError(
      response.status,
      data?.error?.message ?? 'The server is not responding. Please try again.',
      data?.error?.fields,
    );
  }
  return data;
}
