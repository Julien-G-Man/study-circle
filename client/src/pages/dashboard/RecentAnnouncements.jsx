import { useCallback } from 'react';
import { Link } from 'react-router';
import { fetchAnnouncements } from '../../api/announcements.js';
import CourseMark from '../../components/CourseMark.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Notice from '../../components/Notice.jsx';
import SessionsSkeleton from '../../components/SessionsSkeleton.jsx';
import { formatDateTime } from '../../dates.js';
import { useLoad } from '../../hooks/useLoad.js';

// One request goes out per group, so only the groups that meet soonest are read.
const GROUPS_READ = 5;
const SHOWN = 3;

async function loadRecent(groups) {
  const pages = await Promise.all(
    groups.slice(0, GROUPS_READ).map(async ({ id, course }) => {
      const { items } = await fetchAnnouncements(id, { limit: SHOWN });
      return items.map((item) => ({ ...item, groupId: id, course }));
    }),
  );
  return pages.flat().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, SHOWN);
}

/** The latest announcements from the user's next groups. `groups` is undefined while they load. */
export default function RecentAnnouncements({ groups }) {
  const { data: items, error } = useLoad(useCallback(async () => groups && loadRecent(groups), [groups]));
  return (
    <section>
      <div className="section-header"><h2>Recent Announcements</h2></div>
      {error && <Notice type="error">{error.message}</Notice>}
      {!items && !error && <SessionsSkeleton count={SHOWN} />}
      {items?.length === 0 && (
        <EmptyState icon="board" title="No announcements yet"><p>News from your groups appears here.</p></EmptyState>
      )}
      {items?.length > 0 && (
        <ul className="card plain-list sessions feed">
          {items.map(({ id, groupId, course, author, body, createdAt }) => (
            <li key={id}>
              <CourseMark course={course} />
              <div>
                <h3><Link to={`/groups/${groupId}`}>{course}</Link></h3>
                <p className="excerpt">{body}</p>
                <p className="muted">{author.fullName} · {formatDateTime(createdAt)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
