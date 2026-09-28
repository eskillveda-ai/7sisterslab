import React from 'react';
import { cn } from '../../lib/cn';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: string | number;
  height?: string | number;
  rounded?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

const roundedMap = {
  sm: 'rounded-md',
  md: 'rounded-xl',
  lg: 'rounded-2xl',
  xl: 'rounded-3xl',
  full: 'rounded-full',
};

export function Skeleton({
  width,
  height,
  rounded = 'md',
  className,
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      className={cn('animate-shimmer bg-(--bg-elevated) border border-(--border-subtle)', roundedMap[rounded], className)}
      style={{ width, height, ...style }}
      aria-hidden="true"
      {...props}
    />
  );
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('space-y-2.5 w-full', className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          height="14px"
          width={i === lines - 1 ? '65%' : '100%'}
          rounded="sm"
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'p-6 space-y-4 rounded-2xl border border-(--border-default) bg-(--bg-surface) shadow-sm',
        className
      )}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between">
        <Skeleton width="48px" height="48px" rounded="lg" />
        <Skeleton width="80px" height="24px" rounded="full" />
      </div>
      <div className="space-y-2">
        <Skeleton width="75%" height="20px" rounded="md" />
        <SkeletonText lines={2} />
      </div>
      <div className="pt-4 border-t border-(--border-subtle) flex items-center justify-between gap-4">
        <Skeleton width="100px" height="16px" rounded="sm" />
        <Skeleton width="110px" height="36px" rounded="full" />
      </div>
    </div>
  );
}
