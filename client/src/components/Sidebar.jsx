import { useCallback } from 'react';
import { Link, NavLink } from 'react-router';
import { fetchMyGroups } from '../api/groups.js';
import { useAction } from '../hooks/useAction.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { useLoad } from '../hooks/useLoad.js';
import Avatar from './Avatar.jsx';
import Brand from './Brand.jsx';
import Icon from './Icon.jsx';
import Notice from './Notice.jsx';

const BOARDS_SHOWN = 6;

export default function Sidebar({ open, locationKey }) {
  const { user, logout } = useAuth();
  const { run, pending, error } = useAction();
  // Joining, leaving, editing and deleting all end in a navigation, so the list reloads with each one.
  const { data: boards } = useLoad(useCallback(() => fetchMyGroups({ limit: BOARDS_SHOWN }), [locationKey]));

  return (
    <aside className={open ? 'sidebar open' : 'sidebar'} id="sidebar">
      <Brand />
      <nav aria-label="Main">
        <NavLink className="nav-link" to="/dashboard"><Icon name="dashboard" /> Dashboard</NavLink>
        <NavLink className="nav-link" to="/groups" end><Icon name="search" /> Study Groups</NavLink>
        <Link className="nav-link" to="/groups#create"><Icon name="plus" /> Create Group</Link>
      </nav>
      {boards?.items.length > 0 && (
        <nav aria-label="Notice boards">
          <p className="sidebar-heading">Notice Boards</p>
          {boards.items.map((group) => (
            <NavLink className="nav-link" key={group.id} to={`/groups/${group.id}`}>
              <Icon name="board" /> <span>{group.course}</span>
            </NavLink>
          ))}
        </nav>
      )}
      <div className="sidebar-user">
        <Avatar name={user.fullName} />
        <p title={user.email}>{user.fullName}</p>
        <button className="button quiet icon-only" type="button" aria-label="Log out" title="Log out"
          disabled={pending} onClick={() => run(logout)}>
          <Icon name="logout" />
        </button>
      </div>
      {error && <Notice type="error">{error.message}</Notice>}
    </aside>
  );
}
