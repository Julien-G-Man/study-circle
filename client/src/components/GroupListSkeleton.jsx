import Skeleton, { Loading, repeat } from './Skeleton.jsx';

export default function GroupListSkeleton({ count = 3 }) {
  return (
    <Loading className="card-grid">
      {repeat(count, (index) => (
        <div className="card group-card" key={index}>
          <div className="skeleton-lines">
            <Skeleton width="65%" height="1.1rem" />
            <Skeleton width="85%" />
          </div>
          <div className="skeleton-lines">
            <Skeleton width="75%" height="0.8rem" />
            <Skeleton width="50%" height="0.8rem" />
          </div>
          <div className="group-card-footer">
            <Skeleton width="6rem" height="0.8rem" />
            <Skeleton width="4.75rem" height="2.75rem" />
          </div>
        </div>
      ))}
    </Loading>
  );
}
