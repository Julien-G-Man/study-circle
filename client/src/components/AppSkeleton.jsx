import Brand from './Brand.jsx';
import GroupDetailsSkeleton from './GroupDetailsSkeleton.jsx';
import GroupListSkeleton from './GroupListSkeleton.jsx';
import PageHeaderSkeleton from './PageHeaderSkeleton.jsx';
import SessionsSkeleton from './SessionsSkeleton.jsx';
import Skeleton, { repeat } from './Skeleton.jsx';

/** The app shell while the server confirms who is signed in. */
export default function AppSkeleton({ pathname }) {
  return (
    <div className="shell">
      <div className="sidebar">
        <Brand />
        <NavSkeleton />
        <div className="sidebar-user" aria-hidden="true">
          <Skeleton width="2.25rem" height="2.25rem" round />
          <Skeleton width="70%" />
        </div>
      </div>
      <div className="topbar"><Brand /></div>
      <div className="tabbar loading" aria-hidden="true">
        {repeat(5, (index) => <div key={index}><Skeleton width="2.5rem" height="2rem" /></div>)}
      </div>
      <div className="shell-content">
        <main>
          {/^\/groups\/./.test(pathname) && <GroupDetailsSkeleton />}
          {pathname === '/dashboard' && <DashboardSkeleton />}
          {pathname === '/groups' && (
            <>
              <PageHeaderSkeleton />
              <FiltersSkeleton />
              <GroupListSkeleton count={6} />
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <div className="welcome section" aria-hidden="true">
        <div className="skeleton-lines"><Skeleton width="60%" height="1.8rem" /><Skeleton width="80%" /></div>
        <div className="next-session skeleton-lines"><Skeleton width="40%" /><Skeleton height="1.3rem" /></div>
      </div>
      <div className="tiles section loading" aria-hidden="true">
        {repeat(4, (index) => (
          <div className="card skeleton-lines" key={index}>
            <Skeleton width="55%" height="0.8rem" />
            <Skeleton width="35%" height="1.5rem" />
          </div>
        ))}
      </div>
      <div className="overview">
        <SessionsSkeleton />
        <SessionsSkeleton count={3} />
      </div>
    </>
  );
}

function FiltersSkeleton() {
  return (
    <div className="card section filters loading" aria-hidden="true">
      {repeat(3, (index) => (
        <div className="skeleton-lines" key={index}>
          <Skeleton width="4rem" height="0.8rem" />
          <Skeleton height="2.75rem" />
        </div>
      ))}
      <Skeleton width="9rem" height="2.75rem" />
    </div>
  );
}

export function NavSkeleton() {
  return (
    <div className="loading" aria-hidden="true">
      {repeat(3, (index) => (
        <div className="nav-link" key={index}><Skeleton width={`${75 - index * 10}%`} /></div>
      ))}
    </div>
  );
}
