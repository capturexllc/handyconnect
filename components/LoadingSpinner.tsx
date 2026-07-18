
import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', message }) => {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-12 w-12',
    lg: 'h-16 w-16',
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-2 py-4">
      <div className={`animate-spin rounded-full border-t-4 border-b-4 border-primary-DEFAULT ${sizeClasses[size]}`}></div>
      {message && <p className="text-neutral-DEFAULT text-sm">{message}</p>}
    </div>
  );
};

export default LoadingSpinner;
