import { Link } from 'react-router';
import EmptyState from '../../components/EmptyState.jsx';

export default function NotFoundPage() {
  return (
    <div className="public-notice">
      <title>Page not found | StudyCircle</title>
      <EmptyState icon="search" title="This page does not exist">
        <p>The address may be mistyped, or the page may have moved.</p>
        <Link className="button" to="/">Go to the home page</Link>
      </EmptyState>
    </div>
  );
}
