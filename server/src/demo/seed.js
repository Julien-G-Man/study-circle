import { AppError } from '../shared/errors.js';

const STUDENTS = { ama: 'Ama Mensah', kofi: 'Kofi Boateng', esi: 'Esi Owusu', yaw: 'Yaw Asante' };

const GROUPS = [
  {
    course: 'Database Systems',
    topic: 'SQL and Database Design',
    location: 'Study Room 2',
    maxMembers: 20,
    inDays: 2,
    hour: 14,
    leader: 'ama',
    members: ['kofi', 'esi'],
    announcements: [
      'Welcome! We will start with joins and move on to normalisation.',
      'Next session: please bring your notes on primary and foreign keys.',
    ],
  },
  {
    course: 'Web Development',
    topic: 'React Components and State',
    location: 'Computer Lab 1',
    maxMembers: 10,
    inDays: 3,
    hour: 10,
    leader: 'kofi',
    members: ['ama', 'yaw'],
    announcements: ['Install Node.js before we meet so we can start coding straight away.'],
  },
  {
    course: 'Programming',
    topic: 'Recursion Practice',
    location: 'Main Library',
    maxMembers: 8,
    inDays: 4,
    hour: 16,
    leader: 'esi',
    members: ['yaw'],
    announcements: [],
  },
  {
    course: 'Operating Systems',
    topic: 'Process Scheduling',
    location: 'Study Room 5',
    maxMembers: 2,
    inDays: 5,
    hour: 12,
    leader: 'yaw',
    members: ['esi'],
    announcements: [],
  },
  {
    course: 'Computer Networks',
    topic: 'Subnetting Exercises',
    location: 'Main Library',
    maxMembers: 6,
    inDays: 7,
    hour: 15,
    leader: 'kofi',
    members: [],
    announcements: [],
  },
];

/** Fills an empty database through the services. Returns false when the demo accounts already exist. */
export async function seedDemo({ authService, groupsService, announcementsService }, password) {
  const ids = {};
  for (const [name, fullName] of Object.entries(STUDENTS)) {
    const account = { fullName, email: `${name}@example.com`, programme: 'BSc Computer Science', password };
    try {
      const { user, token } = await authService.register(account);
      authService.logout(token);
      ids[name] = user.id;
    } catch (err) {
      if (err instanceof AppError && err.code === 'EMAIL_TAKEN') return false;
      throw err;
    }
  }

  for (const { leader, members, announcements, inDays, hour, ...details } of GROUPS) {
    const meetsAt = new Date();
    meetsAt.setUTCDate(meetsAt.getUTCDate() + inDays);
    meetsAt.setUTCHours(hour, 0, 0, 0);

    const { id } = groupsService.createGroup({ ...details, meetsAt: meetsAt.toISOString() }, ids[leader]);
    members.forEach((member) => groupsService.joinGroup(id, ids[member]));
    announcements.forEach((body) => announcementsService.postAnnouncement(id, { body }, ids[leader]));
  }
  return true;
}
