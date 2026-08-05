import React from 'react';

interface LoadingSkeletonProps {
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ className = 'h-24 w-full' }) => {
  return (
    <div
      className={`bg-[#171717] border border-[#2A2A2A] rounded-xl animate-pulse ${className}`}
    />
  );
};
