import { Link, NavLink, Outlet } from 'react-router';
import { useAction } from '../hooks/useAction.js';
import { useAuth } from '../hooks/useAuth.jsx';
import Notice from './Notice.jsx';

export default function Layout() {
  const { user, loading, error, retry, logout } = useAuth();
  const { run, pending, error: logoutError } = useAction();

  return (
    <>
      <header>
        <nav className="navbar" aria-label="Main">
          <Link className="brand" to="/">STUDYCIRCLE</Link>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/groups">Groups</NavLink>
          {user ? (
            <button className="button" type="button" disabled={pending} onClick={() => run(logout)}>
              Log out
            </button>
          ) : (
            <NavLink to="/login">Log in</NavLink>
          )}
        </nav>
      </header>
      <main className="page">
        {logoutError && <Notice type="error">{logoutError.message}</Notice>}
        {loading && <Notice>Loading…</Notice>}
        {error && (
          <>
            <Notice type="error">{error.message}</Notice>
            <button className="button" type="button" onClick={retry}>Try again</button>
          </>
        )}
        {!loading && !error && <Outlet />}
      </main>
    </>
  );
}
