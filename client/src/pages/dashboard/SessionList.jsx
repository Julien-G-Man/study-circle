import { Link } from 'react-router';
import EmptyState from '../../components/EmptyState.jsx';
import Notice from '../../components/Notice.jsx';
import SessionsSkeleton from '../../components/SessionsSkeleton.jsx';
import { formatDay, formatMonth, formatRelativeDay, formatTime } from '../../dates.js';

export default function SessionList({ data, loading, error }) {
  if (error) return <Notice type="error">{error.message}</Notice>;
  if (!data) return loading && <SessionsSkeleton />;
  if (data.items.length === 0) {
    return (
      <EmptyState icon="calendar" title="No sessions yet">
        <p>Join or create a group to see it here.</p>
        <Link className="button" to="/groups">Find a group</Link>
      </EmptyState>
    );
  }
  return (
    <ul className="card plain-list sessions">
      {data.items.map(({ id, course, topic, meetsAt, location, isLeader }) => (
        <li key={id}>
          <time className="date-block" dateTime={meetsAt}>
            <strong>{formatDay(meetsAt)}</strong> {formatMonth(meetsAt)}
          </time>
          <div>
            <h3><Link to={`/groups/${id}`}>{course}</Link></h3>
            <p>{topic}</p>
            <p className="muted">{formatTime(meetsAt)} · {location}{isLeader && ' · You lead this group'}</p>
          </div>
          <span className="badge">{formatRelativeDay(meetsAt)}</span>
        </li>
      ))}
    </ul>
  );
}
