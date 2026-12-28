import { useCallback, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { fetchMyGroups, searchGroups } from '../../api/groups.js';
import GroupList from '../../components/GroupList.jsx';
import Icon from '../../components/Icon.jsx';
import Notice from '../../components/Notice.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useLoad } from '../../hooks/useLoad.js';

const AVAILABLE_SHOWN = 6;
const NO_GROUPS = { icon: 'groups', title: 'No open groups right now', text: 'Create one and let others join you.' };
const NO_SESSIONS = { icon: 'calendar', title: 'No sessions yet', text: 'Join or create a group to see it here.' };

const loadAvailable = () => searchGroups({ availableOnly: true, limit: 50 });

export default function DashboardPage() {
  const { user } = useAuth();
  const { state } = useLocation();
  const [showPast, setShowPast] = useState(false);
  const available = useLoad(loadAvailable);
  const mine = useLoad(useCallback(() => fetchMyGroups({ upcoming: !showPast, limit: 50 }), [showPast]));
  const joinable = available.data?.items.filter((group) => !group.isMember).slice(0, AVAILABLE_SHOWN);

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Welcome, ${user.fullName}!`}>
        <Link className="button" to="/groups#create"><Icon name="plus" /> Create Group</Link>
      </PageHeader>
      {state?.message && <div className="section"><Notice type="success">{state.message}</Notice></div>}
      <section className="section">
        <div className="section-header">
          <h2>Available Study Groups</h2>
          <Link to="/groups">Search all groups</Link>
        </div>
        <GroupList {...available} groups={joinable} empty={NO_GROUPS} />
      </section>
      <section className="section">
        <div className="section-header">
          <h2>{showPast ? 'All My Sessions' : 'Upcoming Sessions'}</h2>
          <label className="check muted">
            <input type="checkbox" checked={showPast} onChange={(event) => setShowPast(event.target.checked)} />
            Include past sessions
          </label>
        </div>
        <GroupList {...mine} groups={mine.data?.items} empty={NO_SESSIONS} />
      </section>
    </>
  );
}
