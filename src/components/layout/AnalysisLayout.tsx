import React from 'react';

interface AnalysisLayoutProps {
  children: React.ReactNode;
  currentPage: 'recompetes' | 'forecasts';
  onNavigate: (page: 'recompetes' | 'forecasts') => void;
}

export const AnalysisLayout: React.FC<AnalysisLayoutProps> = ({
  children,
  currentPage,
  onNavigate
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-slate-100 to-slate-200 text-slate-900">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full items-center gap-8 px-6 py-3 lg:px-10">
          <h1 className="text-xl font-bold text-slate-800">Forecasts and Recompetes</h1>

          <nav className="flex items-center gap-1">
            <button
              onClick={() => onNavigate('recompetes')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                currentPage === 'recompetes'
                  ? 'bg-blue-100 text-blue-900'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              Recompetes
            </button>
            <button
              onClick={() => onNavigate('forecasts')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                currentPage === 'forecasts'
                  ? 'bg-blue-100 text-blue-900'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              Forecasts
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full flex-col gap-5 px-4 py-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};

export default AnalysisLayout;
