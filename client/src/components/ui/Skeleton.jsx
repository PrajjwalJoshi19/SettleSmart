import React from 'react';
export default function Skeleton({ className = '' }) {
  return <div className={`shimmer rounded-lg ${className}`} />;
}
export function SkeletonCard() {
  return (
    <div className="bg-bg-surface rounded-2xl p-5 border border-border space-y-3">
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
    </div>
  );
}
