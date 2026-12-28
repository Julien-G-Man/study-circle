import { Link } from 'react-router';
import Icon from '../../components/Icon.jsx';
import Skeleton from '../../components/Skeleton.jsx';
import { formatDateTime, formatRelativeDay } from '../../dates.js';

/** `sessions` holds the upcoming groups, soonest first. It is undefined while they load. */
export default function Welcome({ name, sessions }) {
  return (
    <header className="welcome section">
      <title>Dashboard | StudyCircle</title>
      <div>
        <h1>Welcome, {name}!</h1>
        <p>Here is what is happening in your study groups.</p>
        <Link className="button" to="/groups#create"><Icon name="plus" /> Create Group</Link>
      </div>
      <div className="next-session"><NextSession sessions={sessions} /></div>
    </header>
  );
}

function NextSession({ sessions }) {
  if (!sessions) return <div className="skeleton-lines"><Skeleton width="40%" /><Skeleton height="1.3rem" /><Skeleton /></div>;
  if (sessions.length === 0) {
    return (
      <>
        <p>No session planned yet</p>
        <h2><Link to="/groups">Find a study group</Link></h2>
      </>
    );
  }
  const [{ id, course, meetsAt, location }] = sessions;
  return (
    <>
      <p>Next session <span className="badge">{formatRelativeDay(meetsAt)}</span></p>
      <h2><Link to={`/groups/${id}`}>{course}</Link></h2>
      <p><Icon name="calendar" /> {formatDateTime(meetsAt)}</p>
      <p><Icon name="pin" /> {location}</p>
    </>
  );
}
