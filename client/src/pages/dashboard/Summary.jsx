import Icon from '../../components/Icon.jsx';
import Skeleton from '../../components/Skeleton.jsx';
import { daysUntil } from '../../dates.js';

/** Headline figures. `upcoming` and `all` are pages of the user's groups, or null while they load. */
export default function Summary({ upcoming, all }) {
  const ready = upcoming && all;
  const count = (matches) => upcoming.items.filter(matches).length;
  const figures = [
    { icon: 'calendar', label: 'Next 7 days', value: () => count((group) => daysUntil(group.meetsAt) < 7) },
    { icon: 'groups', label: 'Upcoming', value: () => upcoming.total },
    { icon: 'star', label: 'You lead', value: () => count((group) => group.isLeader) },
    { icon: 'clock', label: 'Past', value: () => all.total - upcoming.total },
  ];
  return (
    <section className="section" aria-label="Your sessions in numbers">
      <dl className="tiles">
        {figures.map(({ icon, label, value }) => (
          <div className="card tile" key={label}>
            <dt><span className="tile-icon"><Icon name={icon} /></span> {label}</dt>
            <dd>{ready ? value() : <Skeleton width="2.5rem" height="1.6rem" />}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
