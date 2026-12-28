import crypto from 'node:crypto';
import argon2 from 'argon2';
import { AppError } from '../../shared/errors.js';

const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const ABSOLUTE_TIMEOUT_MS = 8 * 60 * 60 * 1000;

const createToken = () => crypto.randomBytes(32).toString('base64url');
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

export function createAuthService({ repository, now = () => new Date() }) {
  // Verified against when the email is unknown, so response time does not reveal accounts (SEC-16).
  const dummyHash = argon2.hash(createToken());

  function startSession(user, previousToken) {
    const createdAt = now();
    const at = (offsetMs) => new Date(createdAt.getTime() + offsetMs).toISOString();
    const token = createToken();
    const csrfToken = createToken();

    if (previousToken) repository.deleteSession(hashToken(previousToken));
    repository.deleteStaleSessions(at(0), at(-IDLE_TIMEOUT_MS));
    repository.insertSession({
      tokenHash: hashToken(token),
      userId: user.id,
      csrfToken,
      createdAt: at(0),
      expiresAt: at(ABSOLUTE_TIMEOUT_MS),
    });
    return { user, token, csrfToken };
  }

  return {
    async register({ fullName, email, programme, password, previousToken }) {
      const passwordHash = await argon2.hash(password);
      // Nothing is awaited between this check and the insert, so no other request can take the email.
      if (repository.findUserByEmail(email)) throw new AppError('EMAIL_TAKEN');
      const createdAt = now().toISOString();
      const id = repository.insertUser({ fullName, email, programme, passwordHash, createdAt });
      return startSession(repository.findUserById(id), previousToken);
    },

    async login({ email, password, previousToken }) {
      const user = repository.findUserByEmail(email);
      const passwordHash = user ? repository.findPasswordHash(user.id) : await dummyHash;
      const matches = await argon2.verify(passwordHash, password);
      if (!user || !matches) throw new AppError('INVALID_CREDENTIALS');
      return startSession(user, previousToken);
    },

    logout(token) {
      repository.deleteSession(hashToken(token));
    },

    authenticate(token) {
      const tokenHash = hashToken(token);
      const session = repository.findSession(tokenHash);
      if (!session) return null;

      const time = now();
      const isIdle = time - new Date(session.lastSeenAt) >= IDLE_TIMEOUT_MS;
      if (isIdle || time >= new Date(session.expiresAt)) {
        repository.deleteSession(tokenHash);
        return null;
      }
      repository.touchSession(tokenHash, time.toISOString());
      return { user: repository.findUserById(session.userId), csrfToken: session.csrfToken };
    },
  };
}
