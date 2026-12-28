import { Link, Navigate, useLocation } from 'react-router';
import { fieldErrors } from '../../api/client.js';
import Field from '../../components/Field.jsx';
import Icon from '../../components/Icon.jsx';
import Notice from '../../components/Notice.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Skeleton, { Loading, repeat } from '../../components/Skeleton.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useAuth } from '../../hooks/useAuth.jsx';

const BENEFITS = [
  { icon: 'search', text: 'Find groups by course, day or venue' },
  { icon: 'calendar', text: 'See your upcoming sessions in one place' },
  { icon: 'board', text: 'Follow announcements from your group leader' },
];

export default function AccountPage({ mode }) {
  const { user, loading, register, login } = useAuth();
  const { state } = useLocation();
  const { run, pending, error } = useAction();
  const errors = fieldErrors(error);
  const isRegister = mode === 'register';

  if (user) return <Navigate to={state?.from ?? '/dashboard'} replace />;

  function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    run(() => (isRegister ? register(values) : login(values)));
  }

  return (
    <div className="account">
      <section className="account-form stack">
        <PageHeader title={isRegister ? 'Create your student account' : 'Log in to your account'} />
        {error && <Notice type="error">{error.message}</Notice>}
        {loading ? (
          <FormSkeleton fields={isRegister ? 4 : 2} />
        ) : (
          <form className="form" onSubmit={submit}>
            {isRegister && (
              <Field label="Full name" name="fullName" autoComplete="name" required minLength={2} maxLength={100}
                error={errors.fullName} />
            )}
            <Field label="Student email" name="email" type="email" autoComplete="email" required maxLength={254}
              error={errors.email} />
            {isRegister && (
              <Field label="Programme (optional)" name="programme" maxLength={100} error={errors.programme} />
            )}
            <Field label="Password" name="password" type="password" required maxLength={128}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={isRegister ? 10 : undefined} hint={isRegister ? 'At least 10 characters' : undefined}
              error={errors.password} />
            <button className="button primary" disabled={pending}>{isRegister ? 'Register' : 'Log in'}</button>
          </form>
        )}
        <p>
          {isRegister ? 'Already registered? ' : 'New to StudyCircle? '}
          <Link to={isRegister ? '/login' : '/register'} state={state}>
            {isRegister ? 'Log in' : 'Create an account'}
          </Link>
        </p>
      </section>
      <aside className="account-aside">
        <h2>Connect with students taking the same courses.</h2>
        <ul className="plain-list">
          {BENEFITS.map(({ icon, text }) => (
            <li key={icon}><span className="feature-icon"><Icon name={icon} /></span> {text}</li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

function FormSkeleton({ fields }) {
  return (
    <Loading className="form">
      {repeat(fields, (index) => (
        <div className="skeleton-lines" key={index}>
          <Skeleton width="7rem" height="0.8rem" />
          <Skeleton height="2.75rem" />
        </div>
      ))}
      <Skeleton height="2.75rem" />
    </Loading>
  );
}
