import React from 'react';

interface ScoreCardProps {
  score: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

const getScoreColor = (score: number): string => {
  if (score >= 80) return 'text-green-600 border-green-600 bg-green-50';
  if (score >= 60) return 'text-yellow-600 border-yellow-600 bg-yellow-50';
  if (score >= 50) return 'text-orange-600 border-orange-600 bg-orange-50';
  return 'text-red-600 border-red-600 bg-red-50';
};

export default function ScoreCard({ score, label = 'Score', size = 'md' }: ScoreCardProps): React.ReactElement {
  const sizeClasses = {
    sm: { container: 'px-2 py-1', score: 'text-lg', label: 'text-xs' },
    md: { container: 'px-3 py-2', score: 'text-2xl', label: 'text-xs' },
    lg: { container: 'px-4 py-3', score: 'text-3xl', label: 'text-sm' }
  };

  const classes = sizeClasses[size];
  const colorClass = getScoreColor(score);

  return (
    <div className={`${classes.container} ${colorClass} border-2 rounded-lg text-center`}>
      <div className={`${classes.score} font-bold`}>{score}</div>
      <div className={`${classes.label} font-medium uppercase tracking-wide`}>{label}</div>
    </div>
  );
}
