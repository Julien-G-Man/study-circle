import { request } from './client.js';

const unwrap = async (call) => (await call).group;

export const searchGroups = (query) => request('GET', '/groups', { query });
export const fetchMyGroups = (query) => request('GET', '/me/groups', { query });
export const fetchGroup = (id) => unwrap(request('GET', `/groups/${id}`));
export const createGroup = (group) => unwrap(request('POST', '/groups', { body: group }));
export const updateGroup = (id, changes) => unwrap(request('PATCH', `/groups/${id}`, { body: changes }));
export const deleteGroup = (id) => request('DELETE', `/groups/${id}`);
export const joinGroup = (id) => unwrap(request('POST', `/groups/${id}/members`));
export const leaveGroup = (id) => request('DELETE', `/groups/${id}/members/me`);
export const fetchMembers = async (id) => (await request('GET', `/groups/${id}/members`)).items;
