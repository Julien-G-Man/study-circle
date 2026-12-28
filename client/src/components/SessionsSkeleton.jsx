import Skeleton, { Loading, repeat } from './Skeleton.jsx';

export default function SessionsSkeleton({ count = 4 }) {
  return (
    <Loading className="card sessions">
      {repeat(count, (index) => (
        <div className="skeleton-row" key={index}>
          <Skeleton width="3.25rem" height="3.25rem" />
          <div className="skeleton-lines">
            <Skeleton width="45%" />
            <Skeleton width="70%" height="0.8rem" />
          </div>
        </div>
      ))}
    </Loading>
  );
}
