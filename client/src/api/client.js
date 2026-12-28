// Held in memory only, so scripts cannot read it from browser storage.
let csrfToken = null;
let handleUnauthenticated = () => {};

export class ApiError extends Error {
  constructor({ code, message, details = [] }) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
  }
}

export function setCsrfToken(token) {
  csrfToken = token;
}

export function onUnauthenticated(handler) {
  handleUnauthenticated = handler;
}

export async function request(method, path, { query = {}, body } = {}) {
  const search = new URLSearchParams(Object.entries(query).filter(([, value]) => value !== '' && value != null));
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (method !== 'GET' && csrfToken) headers['X-CSRF-Token'] = csrfToken;

  let response;
  try {
    response = await fetch(`/api${path}${search.size > 0 ? `?${search}` : ''}`, {
      method,
      headers,
      credentials: 'same-origin',
      body: body && JSON.stringify(body),
    });
  } catch {
    throw unavailable();
  }
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (response.ok && data) return data;

  const error = data?.error ? new ApiError(data.error) : unavailable();
  if (error.code === 'UNAUTHENTICATED') handleUnauthenticated();
  throw error;
}

export function fieldErrors(error) {
  return Object.fromEntries((error?.details ?? []).map(({ field, message }) => [field, message]));
}

function unavailable() {
  return new ApiError({ code: 'UNAVAILABLE', message: 'StudyCircle could not be reached. Try again shortly.' });
}
