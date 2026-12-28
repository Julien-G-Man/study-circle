import { useCallback } from 'react';
import { fetchMembers } from '../../api/groups.js';
import Avatar from '../../components/Avatar.jsx';
import Notice from '../../components/Notice.jsx';
import PeopleSkeleton from '../../components/PeopleSkeleton.jsx';
import { useLoad } from '../../hooks/useLoad.js';

export default function MemberList({ groupId }) {
  const { data: members, loading, error } = useLoad(useCallback(() => fetchMembers(groupId), [groupId]));
  return (
    <section className="card stack">
      <h2>Members</h2>
      {error && <Notice type="error">{error.message}</Notice>}
      {!members && loading && <PeopleSkeleton />}
      <ul className="plain-list people">
        {members?.map((member) => (
          <li key={member.id}>
            <Avatar name={member.fullName} />
            <span>{member.fullName}</span>
            {member.isLeader && <span className="badge">Leader</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
