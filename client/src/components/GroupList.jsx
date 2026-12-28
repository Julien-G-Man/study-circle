import GroupCard from './GroupCard.jsx';
import Notice from './Notice.jsx';

export default function GroupList({ groups, loading, error, emptyText }) {
  if (error) return <Notice type="error">{error.message}</Notice>;
  if (!groups) return loading && <Notice>Loading…</Notice>;
  if (groups.length === 0) return <Notice>{emptyText}</Notice>;
  return (
    <ul className="plain-list">
      {groups.map((group) => <GroupCard key={group.id} group={group} />)}
    </ul>
  );
}
