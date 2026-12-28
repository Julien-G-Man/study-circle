import { useState } from 'react';
import { useAction } from '../hooks/useAction.js';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';
import Notice from './Notice.jsx';

/** Asks for confirmation before running an action that cannot be undone. */
export default function ConfirmButton({ label, icon, className = '', question, onConfirm }) {
  const [asking, setAsking] = useState(false);
  const { run, pending, error } = useAction();

  async function confirm() {
    if (await run(onConfirm)) setAsking(false);
  }

  return (
    <>
      <button className={`button ${className}`} type="button" onClick={() => setAsking(true)}>
        <Icon name={icon} /> {label}
      </button>
      {asking && (
        <Modal title={label} onClose={() => setAsking(false)}>
          <div className="stack">
            <p>{question}</p>
            {error && <Notice type="error">{error.message}</Notice>}
            <div className="actions end">
              <button className="button" type="button" onClick={() => setAsking(false)}>Cancel</button>
              <button className="button danger" type="button" disabled={pending} onClick={confirm}>{label}</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
