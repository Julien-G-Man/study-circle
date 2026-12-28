import { useState } from 'react';
import { useAction } from '../hooks/useAction.js';
import Notice from './Notice.jsx';

/** Asks for a second click before running an action that cannot be undone. */
export default function ConfirmButton({ label, question, onConfirm }) {
  const [asking, setAsking] = useState(false);
  const { run, pending, error } = useAction();

  if (!asking) {
    return <button className="button" type="button" onClick={() => setAsking(true)}>{label}</button>;
  }
  return (
    <div>
      <p role="alert">{question}</p>
      {error && <Notice type="error">{error.message}</Notice>}
      <button className="button" type="button" disabled={pending} onClick={() => run(onConfirm)}>Yes</button>{' '}
      <button className="button" type="button" autoFocus onClick={() => setAsking(false)}>Cancel</button>
    </div>
  );
}
