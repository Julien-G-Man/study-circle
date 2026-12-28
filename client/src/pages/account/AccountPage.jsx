import { Link, Navigate, useLocation } from 'react-router';
import { fieldErrors } from '../../api/client.js';
import Field from '../../components/Field.jsx';
import Notice from '../../components/Notice.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useAuth } from '../../hooks/useAuth.jsx';

export default function AccountPage({ mode }) {
  const { user, register, login } = useAuth();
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
    <section className="card form narrow">
      <title>{isRegister ? 'Register | StudyCircle' : 'Log in | StudyCircle'}</title>
      <h1>{isRegister ? 'Create your student account' : 'Log in to your account'}</h1>
      {error && <Notice type="error">{error.message}</Notice>}
      <form onSubmit={submit}>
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
      <p>
        {isRegister ? 'Already registered? ' : 'New to StudyCircle? '}
        <Link to={isRegister ? '/login' : '/register'} state={state}>
          {isRegister ? 'Log in' : 'Create an account'}
        </Link>
      </p>
    </section>
  );
}
