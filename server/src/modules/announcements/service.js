import { AppError } from '../../shared/errors.js';

export function createAnnouncementsService({ repository, groupsService }) {
  function assertLeader(groupId, userId) {
    if (!groupsService.getGroup(groupId, userId).isLeader) throw new AppError('FORBIDDEN');
  }

  return {
    listAnnouncements(groupId, { limit, offset }, userId) {
      if (!groupsService.getGroup(groupId, userId).isMember) throw new AppError('FORBIDDEN');
      return { ...repository.listAnnouncements(groupId, { limit, offset }), limit, offset };
    },

    postAnnouncement(groupId, { body }, userId) {
      assertLeader(groupId, userId);
      const createdAt = new Date().toISOString();
      const id = repository.insertAnnouncement({ groupId, authorId: userId, body, createdAt });
      return repository.findAnnouncement(id);
    },

    deleteAnnouncement(groupId, announcementId, userId) {
      assertLeader(groupId, userId);
      const deleted = repository.deleteAnnouncement(groupId, announcementId);
      if (!deleted) throw new AppError('NOT_FOUND');
    },
  };
}
