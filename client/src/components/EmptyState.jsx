import Icon from './Icon.jsx';

export default function EmptyState({ icon, title, children }) {
  return (
    <div className="card empty">
      <Icon name={icon} />
      <h3>{title}</h3>
      {children}
    </div>
  );
}
