import EmptyState from './EmptyState.jsx';
import GroupCard from './GroupCard.jsx';
import GroupListSkeleton from './GroupListSkeleton.jsx';
import Notice from './Notice.jsx';

/** `empty` describes the empty state: its `icon`, `title` and `text`. */
export default function GroupList({ groups, loading, error, empty }) {
  if (error) return <Notice type="error">{error.message}</Notice>;
  if (!groups) return loading && <GroupListSkeleton />;
  if (groups.length === 0) return <EmptyState icon={empty.icon} title={empty.title}><p>{empty.text}</p></EmptyState>;
  return (
    <ul className="plain-list card-grid">
      {groups.map((group) => <GroupCard key={group.id} group={group} />)}
    </ul>
  );
}
