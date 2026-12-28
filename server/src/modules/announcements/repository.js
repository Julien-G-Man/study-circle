const SELECT_ANNOUNCEMENT = `
  SELECT announcements.id, group_id AS groupId, author_id AS authorId, users.full_name AS authorName,
    body, announcements.created_at AS createdAt
  FROM announcements JOIN users ON users.id = author_id`;

export function createAnnouncementsRepository(db) {
  const insertAnnouncement = db.prepare(
    `INSERT INTO announcements (group_id, author_id, body, created_at)
     VALUES (@groupId, @authorId, @body, @createdAt)`,
  );
  const deleteAnnouncement = db.prepare('DELETE FROM announcements WHERE id = ? AND group_id = ?');
  const findAnnouncement = db.prepare(`${SELECT_ANNOUNCEMENT} WHERE announcements.id = ?`);
  const listAnnouncements = db.prepare(
    `${SELECT_ANNOUNCEMENT} WHERE group_id = @groupId
     ORDER BY announcements.created_at DESC, announcements.id DESC LIMIT @limit OFFSET @offset`,
  );
  const countAnnouncements = db.prepare('SELECT count(*) FROM announcements WHERE group_id = ?').pluck();

  return {
    insertAnnouncement: (announcement) => insertAnnouncement.run(announcement).lastInsertRowid,
    deleteAnnouncement: (groupId, id) => deleteAnnouncement.run(id, groupId).changes > 0,
    findAnnouncement: (id) => toAnnouncement(findAnnouncement.get(id)),
    listAnnouncements: (groupId, { limit, offset }) => ({
      items: listAnnouncements.all({ groupId, limit, offset }).map(toAnnouncement),
      total: countAnnouncements.get(groupId),
    }),
  };
}

function toAnnouncement({ id, groupId, authorId, authorName, body, createdAt }) {
  return { id, groupId, author: { id: authorId, fullName: authorName }, body, createdAt };
}
