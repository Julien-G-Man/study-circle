import MessagesSkeleton from './MessagesSkeleton.jsx';
import PageHeaderSkeleton from './PageHeaderSkeleton.jsx';
import PeopleSkeleton from './PeopleSkeleton.jsx';
import Skeleton, { repeat } from './Skeleton.jsx';

export default function GroupDetailsSkeleton() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="details">
        <div className="stack">
          <div className="card stack">
            <Skeleton width="60%" height="1.1rem" />
            {repeat(4, (index) => (
              <div className="skeleton-lines" key={index}>
                <Skeleton width="30%" height="0.75rem" />
                <Skeleton width="75%" />
              </div>
            ))}
          </div>
          <div className="card stack">
            <Skeleton width="35%" height="1.1rem" />
            <PeopleSkeleton />
          </div>
        </div>
        <div className="stack">
          <Skeleton width="8rem" height="1.1rem" />
          <MessagesSkeleton />
        </div>
      </div>
    </>
  );
}
