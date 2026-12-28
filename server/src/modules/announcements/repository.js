const SELECT_ANNOUNCEMENT = `
  SELECT announcements.id, group_id AS groupId, author_id AS authorId, users.full_name AS authorName,
    body, announcements.created_at AS createdAt
  FROM announcements JOIN users ON users.id = author_id`;

export function createAnnouncementsRepository(db) {
  const insertAnnouncement = db.prepare(
    `INSERT INTO announcements (group_id, author_id, body, created_at)
     VALUES (@groupId, @authorId, @body, @createdAt)`,
  );
  const findAnnouncement = db.prepare(`${SELECT_ANNOUNCEMENT} WHERE announcements.id = ?`);

  return {
    insertAnnouncement: (announcement) => insertAnnouncement.run(announcement).lastInsertRowid,
    findAnnouncement: (id) => toAnnouncement(findAnnouncement.get(id)),
  };
}

function toAnnouncement({ id, groupId, authorId, authorName, body, createdAt }) {
  return { id, groupId, author: { id: authorId, fullName: authorName }, body, createdAt };
}
