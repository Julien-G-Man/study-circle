import { AppError } from '../errors.js';

export function sessionCookieName(isProduction) {
  return isProduction ? '__Host-sid' : 'sid';
}

export function readCookie(req, name) {
  const pair = (req.headers.cookie ?? '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return pair?.slice(name.length + 1);
}

/** `authenticate` maps a session token to `{ user, csrfToken }`, or null when the session is not valid. */
export function requireAuth({ authenticate, cookieName }) {
  return (req, _res, next) => {
    const token = readCookie(req, cookieName);
    const session = token ? authenticate(token) : null;
    if (!session) throw new AppError('UNAUTHENTICATED');

    req.user = session.user;
    req.session = { token, csrfToken: session.csrfToken };
    next();
  };
}
