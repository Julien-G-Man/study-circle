import { Link } from 'react-router';

export default function Brand() {
  return (
    <Link className="brand" to="/">
      <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="13" fill="none" stroke="#28a745" strokeWidth="3" strokeDasharray="22 5.2" />
        <circle cx="16" cy="16" r="5" fill="currentColor" />
      </svg>
      StudyCircle
    </Link>
  );
}
