import { useCallback } from 'react';
import { fetchMembers } from '../../api/groups.js';
import Notice from '../../components/Notice.jsx';
import { useLoad } from '../../hooks/useLoad.js';

export default function MemberList({ groupId }) {
  const { data: members, error } = useLoad(useCallback(() => fetchMembers(groupId), [groupId]));
  return (
    <section className="card">
      <h2>Members</h2>
      {error && <Notice type="error">{error.message}</Notice>}
      <ul className="plain-list">
        {members?.map((member) => (
          <li key={member.id}>{member.fullName}{member.isLeader && ' (leader)'}</li>
        ))}
      </ul>
    </section>
  );
}
