import { useCallback, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { fetchMyGroups, searchGroups } from '../../api/groups.js';
import GroupList from '../../components/GroupList.jsx';
import Notice from '../../components/Notice.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useLoad } from '../../hooks/useLoad.js';

const AVAILABLE_SHOWN = 4;

const loadAvailable = () => searchGroups({ availableOnly: true, limit: 50 });

export default function DashboardPage() {
  const { user } = useAuth();
  const { state } = useLocation();
  const [showPast, setShowPast] = useState(false);
  const available = useLoad(loadAvailable);
  const mine = useLoad(useCallback(() => fetchMyGroups({ upcoming: !showPast, limit: 50 }), [showPast]));
  const joinable = available.data?.items.filter((group) => !group.isMember).slice(0, AVAILABLE_SHOWN);

  return (
    <div className="split menu">
      <title>Dashboard | StudyCircle</title>
      <nav className="side-menu" aria-label="Dashboard">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/groups">Study Groups</Link>
        <Link to="/groups#create">Create Group</Link>
        <a href="#sessions">Notice Boards</a>
      </nav>
      <div>
        <h1>Welcome, {user.fullName}!</h1>
        {state?.message && <Notice type="success">{state.message}</Notice>}
        <section>
          <h2>Available Study Groups</h2>
          <GroupList {...available} groups={joinable} emptyText="No open groups right now. Create the first one." />
          <p><Link to="/groups">Search all groups</Link></p>
        </section>
        <section id="sessions">
          <div className="row">
            <h2>{showPast ? 'All My Sessions' : 'Upcoming Sessions'}</h2>
            <label>
              <input type="checkbox" checked={showPast} onChange={(event) => setShowPast(event.target.checked)} />{' '}
              Include past sessions
            </label>
          </div>
          <p className="muted">Open a group to see its notice board.</p>
          <GroupList {...mine} groups={mine.data?.items} emptyText="No sessions yet. Join or create a group." />
        </section>
      </div>
    </div>
  );
}
