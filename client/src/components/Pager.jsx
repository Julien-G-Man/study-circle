export default function Pager({ page, onChange }) {
  const { total, limit, offset } = page;
  if (total <= limit && offset === 0) return null;
  return (
    <nav className="pager" aria-label="Pages">
      <button className="button" type="button" disabled={offset === 0}
        onClick={() => onChange(Math.max(0, offset - limit))}>
        Previous
      </button>
      <span className="muted">Page {offset / limit + 1} of {Math.max(1, Math.ceil(total / limit))}</span>
      <button className="button" type="button" disabled={offset + limit >= total}
        onClick={() => onChange(offset + limit)}>
        Next
      </button>
    </nav>
  );
}
