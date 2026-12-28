import { useCallback } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { fetchGroup } from '../../api/groups.js';
import EmptyState from '../../components/EmptyState.jsx';
import GroupDetailsSkeleton from '../../components/GroupDetailsSkeleton.jsx';
import Icon from '../../components/Icon.jsx';
import Notice from '../../components/Notice.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { useLoad } from '../../hooks/useLoad.js';
import GroupActions from './GroupActions.jsx';
import GroupInformation from './GroupInformation.jsx';
import MemberList from './MemberList.jsx';
import NoticeBoard from './NoticeBoard.jsx';

export default function GroupDetailsPage() {
  const { id } = useParams();
  // A fresh page per group, so that a draft announcement cannot end up on another group's board.
  return <GroupDetails key={id} id={id} />;
}

function GroupDetails({ id }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { data: group, error, reload } = useLoad(useCallback(() => fetchGroup(id), [id]));

  function showChange(message) {
    navigate(`/groups/${id}`, { replace: true, state: { message } });
    reload();
  }

  if (error) return <Notice type="error">{error.message}</Notice>;
  if (!group) return <GroupDetailsSkeleton />;
  return (
    <>
      <Link className="back-link" to="/groups"><Icon name="back" /> Study Groups</Link>
      <PageHeader title={group.course} subtitle={group.topic}>
        <GroupActions group={group} onChange={showChange} />
      </PageHeader>
      {state?.message && <div className="section"><Notice type="success">{state.message}</Notice></div>}
      <div className="details">
        <div className="stack">
          <GroupInformation group={group} />
          {group.isMember && <MemberList groupId={group.id} />}
        </div>
        {group.isMember ? (
          <NoticeBoard groupId={group.id} canPost={group.isLeader} />
        ) : (
          <EmptyState icon="board" title="Notice board">
            <p>Join this group to see its members and announcements.</p>
          </EmptyState>
        )}
      </div>
    </>
  );
}
