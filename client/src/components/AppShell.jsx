import { useCallback, useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { fetchMyGroups } from '../api/groups.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { useLoad } from '../hooks/useLoad.js';
import AppSkeleton from './AppSkeleton.jsx';
import Brand from './Brand.jsx';
import Sidebar from './Sidebar.jsx';
import TabBar from './TabBar.jsx';

const BOARDS_SHOWN = 6;

export default function AppShell() {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    // Braces matter: some browsers return a promise here, which React would call as a cleanup.
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  if (loading) return <AppSkeleton pathname={pathname} />;
  if (!user) return <Navigate to="/login" state={{ from: pathname }} replace />;
  return <Shell />;
}

/** Frame for signed-in pages: a sidebar on wide screens, a tab bar on small ones. */
function Shell() {
  const { key } = useLocation();
  // Joining, leaving, editing and deleting all end in a navigation, so the list reloads with each one.
  const boards = useLoad(useCallback(() => fetchMyGroups({ limit: BOARDS_SHOWN }), [key]));
  return (
    <div className="shell">
      <Sidebar boards={boards} />
      <div className="topbar"><Brand /></div>
      <div className="shell-content"><main><Outlet /></main></div>
      <TabBar boards={boards} />
    </div>
  );
}
