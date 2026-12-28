import { Link } from 'react-router';
import discussionPhoto from '../../../assets/discussion.webp';
import Icon from '../../components/Icon.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';

const FEATURES = [
  { icon: 'plus', title: 'Create', text: 'Start a group for your course and choose when and where to meet.' },
  { icon: 'search', title: 'Join', text: 'Find a group by course, day or venue and take a place.' },
  { icon: 'groups', title: 'Study Together', text: 'Follow the notice board so nobody misses a session.' },
];

export default function HomePage() {
  const { user } = useAuth();
  return (
    <>
      <title>StudyCircle</title>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-text">
            <h1>Find Your Perfect Study Group</h1>
            <p>Connect with students taking the same courses.</p>
            <div className="actions">
              <Link className="button primary" to={user ? '/dashboard' : '/register'}>Get Started</Link>
              {!user && <Link className="button" to="/login">Log in</Link>}
            </div>
          </div>
          <div className="hero-photo">
            <img src={discussionPhoto} width="940" height="529"
              alt="Students talking around a table with laptops and notes" />
            <div className="card" aria-hidden="true">
              <span className="feature-icon"><Icon name="calendar" /></span>
              <div><strong>Database Systems</strong><div className="muted">Tuesday, 2:00 PM · Study Room</div></div>
            </div>
          </div>
        </div>
      </section>
      <div className="landing-section features">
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
