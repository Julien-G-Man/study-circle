import { Link } from 'react-router';
import collectivePhoto from '../../../assets/collective.webp';
import discussionPhoto from '../../../assets/discussion.webp';
import Icon from '../../components/Icon.jsx';
import Skeleton from '../../components/Skeleton.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';

const STEPS = [
  { icon: 'plus', title: 'Create', text: 'Start a group for your course. Choose the topic, time, place and size.' },
  { icon: 'search', title: 'Join', text: 'Search by course, day or venue and take a free place in one click.' },
  { icon: 'groups', title: 'Study Together', text: 'Check the notice board, then meet your group and get to work.' },
];

const ROLES = [
  {
    title: 'When you join a group',
    points: [
      { icon: 'pin', text: 'Know the time, the venue and how many places are taken before you join' },
      { icon: 'board', text: 'Read announcements from the group leader' },
      { icon: 'calendar', text: 'See all your upcoming sessions on one dashboard' },
      { icon: 'logout', text: 'Leave a group if your plans change' },
    ],
  },
  {
    title: 'When you lead a group',
    points: [
      { icon: 'groups', text: 'Set a member limit so the session stays useful' },
      { icon: 'edit', text: 'Change the time or venue when you need to' },
      { icon: 'board', text: 'Post announcements that every member can see' },
      { icon: 'user', text: 'See who has joined' },
    ],
  },
];

export default function HomePage() {
  const { user, loading } = useAuth();
  return (
    <>
      <title>StudyCircle</title>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-text">
            <h1>Find Your Perfect Study Group</h1>
            <p>Connect with students taking the same courses. Find a group that fits your week, or start your own.</p>
            <div className="actions">
              <StartLink />
              {!user && !loading && <Link className="button" to="/login">Log in</Link>}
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

      <section className="landing-section">
        <h2>How it works</h2>
        <ol className="plain-list features">
          {STEPS.map(({ icon, title, text }) => (
            <li className="card" key={title}>
              <span className="feature-icon"><Icon name={icon} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="landing-band">
        <section className="landing-section">
          <h2>Everything your group needs to meet</h2>
          <div className="roles">
            {ROLES.map(({ title, points }) => (
              <div key={title}>
                <h3>{title}</h3>
                <ul className="plain-list">
                  {points.map(({ icon, text }) => <li key={text}><Icon name={icon} /> <span>{text}</span></li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="landing-section">
        <div className="closing">
          <img src={collectivePhoto} width="940" height="352" loading="lazy"
            alt="A group of people sitting together on wooden steps, smiling" />
          <div>
            <h2>Ready to study together?</h2>
            <p>{user ? 'Your groups are waiting on your dashboard.' : 'All you need is your student email address.'}</p>
            <StartLink />
          </div>
        </div>
      </section>
    </>
  );
}

function StartLink() {
  const { user, loading } = useAuth();
  if (loading) return <Skeleton width="9rem" height="2.75rem" />;
  return user
    ? <Link className="button primary" to="/dashboard">Go to Dashboard</Link>
    : <Link className="button primary" to="/register">Get Started</Link>;
}
