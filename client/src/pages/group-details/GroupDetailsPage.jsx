import { useCallback, useState } from 'react';
import { useLocation, useParams } from 'react-router';
import { fetchGroup } from '../../api/groups.js';
import Notice from '../../components/Notice.jsx';
import { useLoad } from '../../hooks/useLoad.js';
import GroupInformation from './GroupInformation.jsx';
import MemberList from './MemberList.jsx';
import NoticeBoard from './NoticeBoard.jsx';

export default function GroupDetailsPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const [message, setMessage] = useState(state?.message);
  const { data: group, error, reload } = useLoad(useCallback(() => fetchGroup(id), [id]));

  function showChange(text) {
    setMessage(text);
    reload();
  }

  if (error) return <Notice type="error">{error.message}</Notice>;
  if (!group) return <Notice>Loading…</Notice>;
  return (
    <>
      <title>{`${group.course} | StudyCircle`}</title>
      <h1>{group.course}</h1>
      <p>Topic: {group.topic}</p>
      {message && <Notice type="success">{message}</Notice>}
      <div className="split panel">
        <div>
          <GroupInformation group={group} onChange={showChange} />
          {group.isMember && <MemberList groupId={group.id} />}
        </div>
        {group.isMember ? (
          <NoticeBoard groupId={group.id} canPost={group.isLeader} />
        ) : (
          <Notice>Join this group to see its members and notice board.</Notice>
        )}
      </div>
    </>
  );
}
