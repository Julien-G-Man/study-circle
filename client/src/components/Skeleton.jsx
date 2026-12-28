/** A grey shape that stands in for content of about the same size. */
export default function Skeleton({ width = '100%', height = '0.9rem', round = false }) {
  return <span className={round ? 'skeleton round' : 'skeleton'} style={{ width, height }} />;
}

/** Wraps placeholders, so that screen readers hear one message in place of the empty shapes. */
export function Loading({ className, children }) {
  return (
    <div className="loading" role="status">
      <span className="visually-hidden">Loading…</span>
      <div className={className} aria-hidden="true">{children}</div>
    </div>
  );
}

export const repeat = (count, render) => Array.from({ length: count }, (_, index) => render(index));
