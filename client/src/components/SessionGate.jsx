import { Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth.jsx';
import Notice from './Notice.jsx';

/** Holds every page back until the server has said who is signed in. */
export default function SessionGate() {
  const { loading, error, retry } = useAuth();
  if (loading) return <div className="session-state"><Notice>Loading…</Notice></div>;
  if (error) {
    return (
      <div className="session-state">
        <Notice type="error">{error.message}</Notice>
        <button className="button" type="button" onClick={retry}>Try again</button>
      </div>
    );
  }
  return <Outlet />;
}
