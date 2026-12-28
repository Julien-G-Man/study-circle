import Skeleton, { Loading, repeat } from './Skeleton.jsx';

export default function PeopleSkeleton() {
  return (
    <Loading className="people">
      {repeat(3, (index) => (
        <div className="skeleton-row" key={index}>
          <Skeleton width="2.25rem" height="2.25rem" round />
          <Skeleton width="55%" />
        </div>
      ))}
    </Loading>
  );
}
