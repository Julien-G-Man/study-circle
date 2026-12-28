const USER_COLUMNS = `users.id, users.full_name AS fullName, users.email, users.programme,
  users.created_at AS createdAt`;

export function createAuthRepository(db) {
  const insertUser = db.prepare(
    `INSERT INTO users (full_name, email, programme, password_hash, created_at)
     VALUES (@fullName, @email, @programme, @passwordHash, @createdAt)`,
  );
  const findUserById = db.prepare(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`);
  const findUserByEmail = db.prepare(`SELECT ${USER_COLUMNS} FROM users WHERE email = ?`);
  const findPasswordHash = db.prepare('SELECT password_hash FROM users WHERE id = ?').pluck();
  const insertSession = db.prepare(
    `INSERT INTO sessions (token_hash, user_id, csrf_token, created_at, last_seen_at, expires_at)
     VALUES (@tokenHash, @userId, @csrfToken, @createdAt, @createdAt, @expiresAt)`,
  );
  const findSession = db.prepare(
    `SELECT user_id AS userId, csrf_token AS csrfToken, last_seen_at AS lastSeenAt, expires_at AS expiresAt
     FROM sessions WHERE token_hash = ?`,
  );
  const touchSession = db.prepare('UPDATE sessions SET last_seen_at = ? WHERE token_hash = ?');
  const deleteSession = db.prepare('DELETE FROM sessions WHERE token_hash = ?');
  const deleteStaleSessions = db.prepare('DELETE FROM sessions WHERE expires_at <= ? OR last_seen_at <= ?');

  return {
    insertUser: (user) => insertUser.run(user).lastInsertRowid,
    findUserById: (id) => findUserById.get(id),
    findUserByEmail: (email) => findUserByEmail.get(email),
    findPasswordHash: (userId) => findPasswordHash.get(userId),
    insertSession: (session) => insertSession.run(session),
    findSession: (tokenHash) => findSession.get(tokenHash),
    touchSession: (tokenHash, seenAt) => touchSession.run(seenAt, tokenHash),
    deleteSession: (tokenHash) => deleteSession.run(tokenHash),
    deleteStaleSessions: (now, idleSince) => deleteStaleSessions.run(now, idleSince),
  };
}
