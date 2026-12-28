export default function PageHeader({ title, subtitle, children }) {
  return (
    <header className="page-header">
      <title>{`${title} | StudyCircle`}</title>
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="actions">{children}</div>}
    </header>
  );
}
