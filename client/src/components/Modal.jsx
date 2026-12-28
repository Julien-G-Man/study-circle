import { useId, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';

/** Render it only while open. The native dialog keeps focus inside and returns it on close. */
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function cancel(event) {
    event.preventDefault();
    onClose();
  }

  // Browsers may close the dialog without a cancel event when Escape is pressed repeatedly.
  function syncClosed() {
    if (!ref.current?.open) onClose();
  }

  // In the body, the dialog stays usable while the open menu makes the page behind it inert.
  return createPortal(
    <dialog ref={ref} className="modal" aria-labelledby={titleId} onCancel={cancel} onClose={syncClosed}>
      <h2 id={titleId}>{title}</h2>
      {children}
      {/* Last in the document, so that focus starts on the content. */}
      <button className="button quiet icon-only" type="button" aria-label="Close" onClick={onClose}>
        <Icon name="close" />
      </button>
    </dialog>,
    document.body,
  );
}
