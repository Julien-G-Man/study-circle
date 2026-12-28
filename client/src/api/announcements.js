import { request } from './client.js';

const path = (groupId) => `/groups/${groupId}/announcements`;

export const fetchAnnouncements = (groupId, query) => request('GET', path(groupId), { query });
export const postAnnouncement = (groupId, body) => request('POST', path(groupId), { body: { body } });
export const deleteAnnouncement = (groupId, id) => request('DELETE', `${path(groupId)}/${id}`);
