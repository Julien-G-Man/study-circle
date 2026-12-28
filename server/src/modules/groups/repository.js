const MEMBER_COUNT = '(SELECT count(*) FROM group_members WHERE group_id = study_groups.id)';

const SELECT_GROUP = `
  SELECT study_groups.id, course, topic, meets_at AS meetsAt, location, max_members AS maxMembers,
    ${MEMBER_COUNT} AS memberCount, leader_id AS leaderId, users.full_name AS leaderName,
    EXISTS (SELECT 1 FROM group_members WHERE group_id = study_groups.id AND user_id = @userId) AS isMember,
    leader_id = @userId AS isLeader, study_groups.created_at AS createdAt
  FROM study_groups JOIN users ON users.id = leader_id`;

// A filter that is not in use is bound as NULL, which switches its condition off.
const SEARCH_CONDITIONS = `
  WHERE (@q IS NULL OR course LIKE @q ESCAPE '\\' OR topic LIKE @q ESCAPE '\\')
    AND (@course IS NULL OR course LIKE @course ESCAPE '\\')
    AND (@location IS NULL OR location LIKE @location ESCAPE '\\')
    AND (@after IS NULL OR meets_at > @after)
    AND (@from IS NULL OR meets_at >= @from)
    AND (@before IS NULL OR meets_at < @before)
    AND (@availableOnly = 0 OR ${MEMBER_COUNT} < max_members)`;

const MEMBERSHIP_CONDITIONS = `
  WHERE study_groups.id IN (SELECT group_id FROM group_members WHERE user_id = @userId)
    AND (@after IS NULL OR meets_at > @after)`;

const PAGE = 'ORDER BY meets_at, study_groups.id LIMIT @limit OFFSET @offset';

export function createGroupsRepository(db) {
  const insertGroup = db.prepare(
    `INSERT INTO study_groups (course, topic, meets_at, location, max_members, leader_id, created_at, updated_at)
     VALUES (@course, @topic, @meetsAt, @location, @maxMembers, @leaderId, @createdAt, @createdAt)`,
  );
  const updateGroup = db.prepare(
    `UPDATE study_groups SET course = @course, topic = @topic, meets_at = @meetsAt, location = @location,
       max_members = @maxMembers, updated_at = @updatedAt
     WHERE id = @id`,
  );
  const deleteGroup = db.prepare('DELETE FROM study_groups WHERE id = ?');
  const insertMember = db.prepare('INSERT INTO group_members (group_id, user_id, joined_at) VALUES (?, ?, ?)');
  const deleteMember = db.prepare('DELETE FROM group_members WHERE group_id = ? AND user_id = ?');
  const listMembers = db.prepare(
    `SELECT users.id, users.full_name AS fullName, joined_at AS joinedAt
     FROM group_members JOIN users ON users.id = user_id
     WHERE group_id = ? ORDER BY joined_at, users.id`,
  );
  const findGroup = db.prepare(`${SELECT_GROUP} WHERE study_groups.id = @id`);
  const searchGroups = db.prepare(`${SELECT_GROUP} ${SEARCH_CONDITIONS} ${PAGE}`);
  const countGroups = db.prepare(`SELECT count(*) FROM study_groups ${SEARCH_CONDITIONS}`).pluck();
  const listMemberGroups = db.prepare(`${SELECT_GROUP} ${MEMBERSHIP_CONDITIONS} ${PAGE}`);
  const countMemberGroups = db.prepare(`SELECT count(*) FROM study_groups ${MEMBERSHIP_CONDITIONS}`).pluck();

  return {
    inTransaction: (work) => db.transaction(work)(),
    insertGroup: (group) => insertGroup.run(group).lastInsertRowid,
    updateGroup: (group) => updateGroup.run(group),
    deleteGroup: (id) => deleteGroup.run(id),
    insertMember: (groupId, userId, joinedAt) => insertMember.run(groupId, userId, joinedAt),
    deleteMember: (groupId, userId) => deleteMember.run(groupId, userId),
    listMembers: (groupId) => listMembers.all(groupId),
    findGroup(id, userId) {
      const row = findGroup.get({ id, userId });
      return row && toGroup(row);
    },
    searchGroups({ q, course, location, after, from, before, availableOnly }, { limit, offset }, userId) {
      const filters = {
        q: toPattern(q),
        course: toPattern(course),
        location: toPattern(location),
        after: after ?? null,
        from: from ?? null,
        before: before ?? null,
        availableOnly: availableOnly ? 1 : 0,
      };
      return {
        items: searchGroups.all({ ...filters, limit, offset, userId }).map(toGroup),
        total: countGroups.get(filters),
      };
    },
    listMemberGroups: (userId, after, { limit, offset }) => ({
      items: listMemberGroups.all({ userId, after, limit, offset }).map(toGroup),
      total: countMemberGroups.get({ userId, after }),
    }),
  };
}

function toPattern(text) {
  return text ? `%${text.replace(/[\\%_]/g, '\\$&')}%` : null;
}

function toGroup({ leaderId, leaderName, isMember, isLeader, createdAt, ...group }) {
  return {
    ...group,
    leader: { id: leaderId, fullName: leaderName },
    isMember: isMember === 1,
    isLeader: isLeader === 1,
    createdAt,
  };
}
