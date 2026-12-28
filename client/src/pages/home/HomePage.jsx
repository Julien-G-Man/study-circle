import { Link } from 'react-router';
import { useAuth } from '../../hooks/useAuth.jsx';

const STEPS = [
  { title: 'Create', text: 'Start a group for your course and choose when and where to meet.' },
  { title: 'Join', text: 'Find a group by course, day or venue and take a place.' },
  { title: 'Study Together', text: 'Follow the notice board so nobody misses a session.' },
];

export default function HomePage() {
  const { user } = useAuth();
  return (
    <>
      <title>StudyCircle</title>
      <section className="card hero">
        <h1>Find Your Perfect Study Group</h1>
        <p>Connect with students taking the same courses.</p>
        <Link className="button primary" to={user ? '/dashboard' : '/register'}>Get Started</Link>
      </section>
      <div className="columns">
        {STEPS.map(({ title, text }) => (
          <section className="card" key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
    </>
  );
}
