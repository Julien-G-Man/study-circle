const MEMBER_COUNT = '(SELECT count(*) FROM group_members WHERE group_id = study_groups.id)';

const SELECT_GROUP = `
  SELECT study_groups.id, course, topic, meets_at AS meetsAt, location, max_members AS maxMembers,
    ${MEMBER_COUNT} AS memberCount, leader_id AS leaderId, users.full_name AS leaderName,
    EXISTS (SELECT 1 FROM group_members WHERE group_id = study_groups.id AND user_id = @userId) AS isMember,
    leader_id = @userId AS isLeader, study_groups.created_at AS createdAt
  FROM study_groups JOIN users ON users.id = leader_id`;

export function createGroupsRepository(db) {
  const insertGroup = db.prepare(
    `INSERT INTO study_groups (course, topic, meets_at, location, max_members, leader_id, created_at, updated_at)
     VALUES (@course, @topic, @meetsAt, @location, @maxMembers, @leaderId, @createdAt, @createdAt)`,
  );
  const insertMember = db.prepare('INSERT INTO group_members (group_id, user_id, joined_at) VALUES (?, ?, ?)');
  const findGroup = db.prepare(`${SELECT_GROUP} WHERE study_groups.id = @id`);

  return {
    inTransaction: (work) => db.transaction(work)(),
    insertGroup: (group) => insertGroup.run(group).lastInsertRowid,
    insertMember: (groupId, userId, joinedAt) => insertMember.run(groupId, userId, joinedAt),
    findGroup(id, userId) {
      const row = findGroup.get({ id, userId });
      return row && toGroup(row);
    },
  };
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
