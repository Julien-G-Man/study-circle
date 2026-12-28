import { useEffect, useRef, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth.jsx';
import AppSkeleton from './AppSkeleton.jsx';
import Brand from './Brand.jsx';
import Icon from './Icon.jsx';
import Sidebar from './Sidebar.jsx';

const WIDE_SCREEN = '(min-width: 60rem)';

/** Frame for signed-in pages. The sidebar is always visible on wide screens and a drawer on small ones. */
export default function AppShell() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);

  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    // Braces matter: some browsers return a promise here, which React would call as a cleanup.
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const close = () => setOpen(false);
    const button = menuButton.current;
    const closeOnEscape = (event) => event.key === 'Escape' && close();
    const wideScreen = window.matchMedia(WIDE_SCREEN);

    document.querySelector('#sidebar a').focus();
    document.addEventListener('keydown', closeOnEscape);
    wideScreen.addEventListener('change', close);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      wideScreen.removeEventListener('change', close);
      button?.focus();
    };
  }, [open]);

  if (loading) return <AppSkeleton pathname={location.pathname} />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return (
    <div className="shell">
      <Sidebar open={open} locationKey={location.key} />
      {open && <button className="backdrop" type="button" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <div inert={open}>
        <div className="topbar">
          <button ref={menuButton} className="button quiet icon-only" type="button" aria-label="Open menu"
            aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(true)}>
            <Icon name="menu" />
          </button>
          <Brand />
        </div>
        <div className="shell-content"><main><Outlet /></main></div>
      </div>
    </div>
  );
}
