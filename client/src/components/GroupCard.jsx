import { Link, useNavigate } from 'react-router';
import { joinGroup } from '../api/groups.js';
import { formatDateTime } from '../dates.js';
import { useAction } from '../hooks/useAction.js';
import CourseMark from './CourseMark.jsx';
import Icon from './Icon.jsx';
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
    <li className="card group-card">
      <div className="group-card-title">
        <CourseMark course={group.course} />
        <div>
          <h3><Link to={path}>{group.course}</Link></h3>
          <p>{group.topic}</p>
        </div>
        {group.isMember && <span className="badge">{group.isLeader ? 'Leader' : 'Joined'}</span>}
      </div>
      <ul className="plain-list meta muted">
        <li><Icon name="calendar" /> <span>{formatDateTime(group.meetsAt)}</span></li>
        <li><Icon name="pin" /> <span>{group.location}</span></li>
      </ul>
      {error && <Notice type="error">{error.message}</Notice>}
      <div className="group-card-footer">
        <span className="muted">{group.memberCount} / {group.maxMembers} members</span>
        {group.isMember ? (
          <Link className="button" to={path} aria-label={`View ${group.course}`}>View</Link>
        ) : (
          <button className="button primary" type="button" disabled={pending} onClick={join}
            aria-label={`Join ${group.course}`}>
            Join
          </button>
        )}
      </div>
    </li>
  );
}
