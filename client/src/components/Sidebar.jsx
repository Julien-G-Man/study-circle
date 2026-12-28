import { Link, NavLink } from 'react-router';
import { useAction } from '../hooks/useAction.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { NavSkeleton } from './AppSkeleton.jsx';
import Avatar from './Avatar.jsx';
import Brand from './Brand.jsx';
import CourseMark from './CourseMark.jsx';
import Icon from './Icon.jsx';
import Notice from './Notice.jsx';

export default function Sidebar({ boards }) {
  const { user, logout } = useAuth();
  const { run, pending, error } = useAction();

  return (
    <aside className="sidebar">
      <Brand />
      <nav aria-label="Main">
        <NavLink className="nav-link" to="/dashboard"><Icon name="dashboard" /> Dashboard</NavLink>
        <NavLink className="nav-link" to="/groups" end><Icon name="search" /> Study Groups</NavLink>
        <Link className="nav-link" to="/groups#create"><Icon name="plus" /> Create Group</Link>
      </nav>
      {!boards.data && boards.loading && <NavSkeleton />}
      {boards.data?.items.length > 0 && (
        <nav aria-label="Notice boards">
          <p className="sidebar-heading">Notice Boards</p>
          {boards.data.items.map(({ id, course }) => (
            <NavLink className="nav-link" key={id} to={`/groups/${id}`}>
              <CourseMark course={course} /> <span>{course}</span>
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
