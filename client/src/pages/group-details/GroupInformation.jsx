import Icon from '../../components/Icon.jsx';
import { formatDateTime } from '../../dates.js';

export default function GroupInformation({ group }) {
  const rows = [
    { icon: 'calendar', label: 'Meeting', value: formatDateTime(group.meetsAt) },
    { icon: 'pin', label: 'Location', value: group.location },
    { icon: 'groups', label: 'Members', value: `${group.memberCount} / ${group.maxMembers}` },
    { icon: 'board', label: 'Group leader', value: group.leader.fullName },
  ];
  return (
    <section className="card stack">
      <h2>Group Information</h2>
      <dl className="facts">
        {rows.map(({ icon, label, value }) => (
          <div key={label}>
            <Icon name={icon} />
            <dt className="muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
