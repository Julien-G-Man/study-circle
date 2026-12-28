import { createAnnouncementsRepository } from './modules/announcements/repository.js';
import { createAnnouncementsService } from './modules/announcements/service.js';
import { createAuthRepository } from './modules/auth/repository.js';
import { createAuthService } from './modules/auth/service.js';
import { createGroupsRepository } from './modules/groups/repository.js';
import { createGroupsService } from './modules/groups/service.js';

export function createServices(db) {
  const authService = createAuthService({ repository: createAuthRepository(db) });
  const groupsService = createGroupsService({ repository: createGroupsRepository(db) });
  const announcementsService = createAnnouncementsService({
    repository: createAnnouncementsRepository(db),
    groupsService,
  });
  return { authService, groupsService, announcementsService };
}
