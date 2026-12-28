import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth.jsx';
import Brand from './Brand.jsx';

export default function PublicLayout() {
  const { user, loading } = useAuth();
  return (
    <div className="public">
      <header>
        <nav className="navbar" aria-label="Main">
          <Brand />
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/groups">Groups</NavLink>
          {!user && !loading && <NavLink to="/login">Log in</NavLink>}
        </nav>
      </header>
      <main><Outlet /></main>
      <footer className="footer">StudyCircle · CSM399 Capstone, Group 10</footer>
    </div>
  );
}
