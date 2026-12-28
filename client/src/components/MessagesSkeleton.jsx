import Skeleton, { Loading, repeat } from './Skeleton.jsx';

export default function MessagesSkeleton() {
  return (
    <Loading className="stack">
      {repeat(2, (index) => (
        <div className="card skeleton-lines" key={index}>
          <div className="skeleton-row">
            <Skeleton width="2.25rem" height="2.25rem" round />
            <div className="skeleton-lines">
              <Skeleton width="8rem" />
              <Skeleton width="11rem" height="0.75rem" />
            </div>
          </div>
          <Skeleton width="90%" />
        </div>
      ))}
    </Loading>
  );
}
