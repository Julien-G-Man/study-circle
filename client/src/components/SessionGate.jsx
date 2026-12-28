import { Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth.jsx';
import Notice from './Notice.jsx';

/** Replaces every page with an error when the server cannot say who is signed in. */
export default function SessionGate() {
  const { error, retry } = useAuth();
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
