import React from 'react';

interface PageContainerProps {
  title?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export const PageContainer: React.FC<PageContainerProps> = ({ title, actions, children }) => {
  return (
    <div className="container mx-auto px-4 py-6">
      {title && (
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">{title}</h1>
          {actions && <div>{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
};
