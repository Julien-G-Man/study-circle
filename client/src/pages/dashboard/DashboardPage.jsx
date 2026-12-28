import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { fetchMyGroups, searchGroups } from '../../api/groups.js';
import GroupList from '../../components/GroupList.jsx';
import Notice from '../../components/Notice.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useLoad } from '../../hooks/useLoad.js';
import RecentAnnouncements from './RecentAnnouncements.jsx';
import SessionList from './SessionList.jsx';
import Summary from './Summary.jsx';
import Welcome from './Welcome.jsx';

const AVAILABLE_SHOWN = 3;
const NO_GROUPS = { icon: 'groups', title: 'No open groups right now', text: 'Create one and let others join you.' };

const loadUpcoming = () => fetchMyGroups({ limit: 50 });
const loadAll = () => fetchMyGroups({ upcoming: false, limit: 50 });
const loadAvailable = () => searchGroups({ availableOnly: true, limit: 50 });

export default function DashboardPage() {
  const { user } = useAuth();
  const { state } = useLocation();
  const [showPast, setShowPast] = useState(false);
  const upcoming = useLoad(loadUpcoming);
  const all = useLoad(loadAll);
  const available = useLoad(loadAvailable);
  const joinable = available.data?.items.filter((group) => !group.isMember).slice(0, AVAILABLE_SHOWN);

  return (
    <>
      {state?.message && <div className="section"><Notice type="success">{state.message}</Notice></div>}
      <Welcome name={user.fullName} sessions={upcoming.error ? [] : upcoming.data?.items} />
      {!upcoming.error && !all.error && <Summary upcoming={upcoming.data} all={all.data} />}
      <div className="overview section">
        <section>
          <div className="section-header">
            <h2>{showPast ? 'All My Sessions' : 'Upcoming Sessions'}</h2>
            <label className="check muted">
              <input type="checkbox" checked={showPast} onChange={(event) => setShowPast(event.target.checked)} />
              Include past sessions
            </label>
          </div>
          <SessionList {...(showPast ? all : upcoming)} />
        </section>
        {!upcoming.error && <RecentAnnouncements groups={upcoming.data?.items} />}
      </div>
      <section className="section carousel">
        <div className="section-header">
          <h2>Available Study Groups</h2>
          <Link to="/groups">Search all groups</Link>
        </div>
        <GroupList {...available} groups={joinable} empty={NO_GROUPS} />
      </section>
    </>
  );
}
