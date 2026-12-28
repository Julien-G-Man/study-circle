import { AppError } from '../../shared/errors.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export function createGroupsService({ repository }) {
  function getGroup(id, userId) {
    const group = repository.findGroup(id, userId);
    if (!group) throw new AppError('NOT_FOUND');
    return group;
  }

  function getLedGroup(id, userId) {
    const group = getGroup(id, userId);
    if (!group.isLeader) throw new AppError('FORBIDDEN');
    return group;
  }

  return {
    getGroup,

    searchGroups({ q, course, location, date, availableOnly, includePast, limit, offset }, userId) {
      const filters = { q, course, location, availableOnly };
      if (!includePast) filters.after = new Date().toISOString();
      if (date) {
        filters.from = new Date(date).toISOString();
        filters.before = new Date(Date.parse(date) + DAY_MS).toISOString();
      }
      return { ...repository.searchGroups(filters, { limit, offset }, userId), limit, offset };
    },

    listMyGroups({ upcoming, limit, offset }, userId) {
      const after = upcoming ? new Date().toISOString() : null;
      return { ...repository.listMemberGroups(userId, after, { limit, offset }), limit, offset };
    },

    createGroup({ course, topic, meetsAt, location, maxMembers }, userId) {
      const now = new Date();
      assertMeetingTime(meetsAt, now);
      const createdAt = now.toISOString();

      return repository.inTransaction(() => {
        const group = { course, topic, meetsAt, location, maxMembers, leaderId: userId, createdAt };
        const id = repository.insertGroup(group);
        repository.insertMember(id, userId, createdAt);
        return getGroup(id, userId);
      });
    },

    listMembers(id, userId) {
      const group = getGroup(id, userId);
      if (!group.isMember) throw new AppError('FORBIDDEN');
      return repository
        .listMembers(id)
        .map((member) => ({ ...member, isLeader: member.id === group.leader.id }));
    },

    joinGroup(id, userId) {
      const joinedAt = new Date().toISOString();
      return repository.inTransaction(() => {
        const group = getGroup(id, userId);
        if (group.isMember) throw new AppError('ALREADY_MEMBER');
        if (group.meetsAt <= joinedAt) throw new AppError('GROUP_CLOSED');
        if (group.memberCount >= group.maxMembers) throw new AppError('GROUP_FULL');

        repository.insertMember(id, userId, joinedAt);
        return getGroup(id, userId);
      });
    },

    leaveGroup(id, userId) {
      repository.inTransaction(() => {
        const group = getGroup(id, userId);
        if (group.isLeader) throw new AppError('LEADER_CANNOT_LEAVE');
        if (!group.isMember) throw new AppError('NOT_FOUND');
        repository.deleteMember(id, userId);
      });
    },

    deleteGroup(id, userId) {
      repository.inTransaction(() => {
        getLedGroup(id, userId);
        repository.deleteGroup(id);
      });
    },

    updateGroup(id, changes, userId) {
      const now = new Date();
      return repository.inTransaction(() => {
        const group = getLedGroup(id, userId);
        const {
          course = group.course,
          topic = group.topic,
          meetsAt = group.meetsAt,
          location = group.location,
          maxMembers = group.maxMembers,
        } = changes;

        if (meetsAt !== group.meetsAt) assertMeetingTime(meetsAt, now);
        if (maxMembers < group.memberCount) throw new AppError('CAPACITY_BELOW_MEMBERS');

        repository.updateGroup({ id, course, topic, meetsAt, location, maxMembers, updatedAt: now.toISOString() });
        return getGroup(id, userId);
      });
    },
  };
}

function assertMeetingTime(meetsAt, now) {
  const latest = new Date(now);
  latest.setUTCFullYear(latest.getUTCFullYear() + 1);

  const time = new Date(meetsAt);
  let message;
  if (time <= now) message = 'Must be in the future';
  if (time > latest) message = 'Must be within the next year';
  if (message) throw new AppError('VALIDATION_ERROR', { details: [{ field: 'meetsAt', message }] });
}
