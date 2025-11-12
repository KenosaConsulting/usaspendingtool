import React from 'react';

interface PriorityBadgeProps {
  priority: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function PriorityBadge({ priority, size = 'md' }: PriorityBadgeProps): React.ReactElement {
  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-lg'
  };

  const stars = Array.from({ length: 5 }, (_, i) => i + 1);

  return (
    <div className={`flex items-center space-x-0.5 ${sizeClasses[size]}`} title={`Priority: ${priority} out of 5`}>
      {stars.map((star) => (
        <span key={star} className={star <= priority ? 'text-yellow-500' : 'text-gray-300'}>
          ⭐
        </span>
      ))}
    </div>
  );
}
