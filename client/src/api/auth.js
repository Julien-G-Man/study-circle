import { request, setCsrfToken } from './client.js';

async function startSession(call) {
  const { user, csrfToken } = await call;
  setCsrfToken(csrfToken);
  return user;
}

export const register = (details) => startSession(request('POST', '/auth/register', { body: details }));
export const login = (credentials) => startSession(request('POST', '/auth/login', { body: credentials }));
export const fetchCurrentUser = () => startSession(request('GET', '/auth/me'));

export async function logout() {
  await request('POST', '/auth/logout');
  setCsrfToken(null);
}
