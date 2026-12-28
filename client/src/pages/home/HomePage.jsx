import { Link } from 'react-router';
import Icon from '../../components/Icon.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';

const FEATURES = [
  { icon: 'plus', title: 'Create', text: 'Start a group for your course and choose when and where to meet.' },
  { icon: 'search', title: 'Join', text: 'Find a group by course, day or venue and take a place.' },
  { icon: 'groups', title: 'Study Together', text: 'Follow the notice board so nobody misses a session.' },
];

const PREVIEW = [
  { icon: 'groups', title: 'Database Systems', text: 'SQL and Database Design' },
  { icon: 'calendar', title: 'Tuesday, 2:00 PM', text: 'Study Room' },
  { icon: 'board', title: 'New announcement', text: 'Bring your notes to the next session' },
];

export default function HomePage() {
  const { user } = useAuth();
  return (
    <>
      <title>StudyCircle</title>
      <section className="hero">
        <div className="hero-inner">
          <div>
            <h1>Find Your Perfect Study Group</h1>
            <p>Connect with students taking the same courses.</p>
            <div className="actions">
              <Link className="button primary" to={user ? '/dashboard' : '/register'}>Get Started</Link>
              {!user && <Link className="button" to="/login">Log in</Link>}
            </div>
          </div>
          <div className="preview" aria-hidden="true">
            {PREVIEW.map(({ icon, title, text }) => (
              <div className="card" key={title}>
                <span className="feature-icon"><Icon name={icon} /></span>
                <div><strong>{title}</strong><div className="muted">{text}</div></div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="features">
        {FEATURES.map(({ icon, title, text }) => (
          <section className="card" key={title}>
            <span className="feature-icon"><Icon name={icon} /></span>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
    </>
  );
}
