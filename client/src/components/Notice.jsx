export default function Notice({ type = 'info', children }) {
  return (
    <p className={`notice ${type}`} role={type === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}
