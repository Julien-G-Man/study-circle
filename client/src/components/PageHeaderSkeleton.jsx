import Skeleton from './Skeleton.jsx';

export default function PageHeaderSkeleton() {
  return (
    <div className="page-header loading" aria-hidden="true">
      <div className="skeleton-lines">
        <Skeleton width="13rem" height="1.7rem" />
        <Skeleton width="9rem" />
      </div>
      <Skeleton width="9.5rem" height="2.75rem" />
    </div>
  );
}
