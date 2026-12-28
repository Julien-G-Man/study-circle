import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { useAction } from '../hooks/useAction.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { NavSkeleton } from './AppSkeleton.jsx';
import Avatar from './Avatar.jsx';
import CourseMark from './CourseMark.jsx';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';
import Notice from './Notice.jsx';

/** Main navigation on small screens, within reach of the thumb. */
export default function TabBar({ boards }) {
  const { user } = useAuth();
  const { key } = useLocation();
  const [sheet, setSheet] = useState(null);
  const close = () => setSheet(null);

  useEffect(close, [key]);

  return (
    <>
      <nav className="tabbar" aria-label="Main">
        <NavLink to="/dashboard"><Icon name="dashboard" /> Dashboard</NavLink>
        <NavLink to="/groups"><Icon name="search" /> Groups</NavLink>
        <Link className="tabbar-create" to="/groups#create"><Icon name="plus" /> Create</Link>
        <button type="button" aria-haspopup="dialog" onClick={() => setSheet('boards')}>
          <Icon name="board" /> Boards
        </button>
        <button type="button" aria-haspopup="dialog" onClick={() => setSheet('profile')}>
          <Avatar name={user.fullName} /> Profile
        </button>
      </nav>
      {sheet === 'boards' && <Modal title="Notice Boards" onClose={close}><BoardLinks boards={boards} /></Modal>}
      {sheet === 'profile' && <Modal title="Profile" onClose={close}><Profile user={user} /></Modal>}
    </>
  );
}

function BoardLinks({ boards: { data, error } }) {
  if (error) return <Notice type="error">{error.message}</Notice>;
  if (!data) return <NavSkeleton />;
  if (data.items.length === 0) return <p>Join or create a group to see its notice board here.</p>;
  return (
    <ul className="plain-list sheet-links">
      {data.items.map(({ id, course, topic }) => (
        <li key={id}>
          <Link to={`/groups/${id}`}>
            <CourseMark course={course} />
            <span><strong>{course}</strong> <span className="muted">{topic}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Profile({ user }) {
  const { logout } = useAuth();
  const { run, pending, error } = useAction();
  return (
    <div className="stack">
      <div className="profile">
        <Avatar name={user.fullName} />
        <div>
          <h3>{user.fullName}</h3>
          <p className="muted">{user.email}</p>
          {user.programme && <p className="muted">{user.programme}</p>}
        </div>
      </div>
      {error && <Notice type="error">{error.message}</Notice>}
      <button className="button" type="button" disabled={pending} onClick={() => run(logout)}>
        <Icon name="logout" /> Log out
      </button>
    </div>
  );
}
