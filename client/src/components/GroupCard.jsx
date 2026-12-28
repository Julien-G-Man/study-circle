import { Link, useNavigate } from 'react-router';
import { joinGroup } from '../api/groups.js';
import { formatDateTime } from '../dates.js';
import { useAction } from '../hooks/useAction.js';
import Notice from './Notice.jsx';

export default function GroupCard({ group }) {
  const navigate = useNavigate();
  const { run, pending, error } = useAction();
  const path = `/groups/${group.id}`;

  const join = () =>
    run(async () => {
      await joinGroup(group.id);
      navigate(path, { state: { message: 'You joined this group.' } });
    });

  return (
    <li className="card">
      <div className="row">
        <h3><Link to={path}>{group.course}</Link></h3>
        {group.isMember ? (
          <Link className="button" to={path} aria-label={`View ${group.course}`}>View</Link>
        ) : (
          <button className="button primary" type="button" disabled={pending} onClick={join}
            aria-label={`Join ${group.course}`}>
            Join
          </button>
        )}
      </div>
      <p>{group.topic}</p>
      <p className="muted">
        {formatDateTime(group.meetsAt)} · {group.location} · {group.memberCount} / {group.maxMembers} members
      </p>
      {error && <Notice type="error">{error.message}</Notice>}
    </li>
  );
}
