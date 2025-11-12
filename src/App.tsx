import React from 'react';
import { AnalysisLayout } from './components/layout/AnalysisLayout';
import { RecompetePage } from './features/recompete/RecompetePage';
import { ForecastsPage } from './pages/ForecastsPage';

type Page = 'recompetes' | 'forecasts';

function App() {
  const [currentPage, setCurrentPage] = React.useState<Page>('recompetes');

  return (
    <AnalysisLayout currentPage={currentPage} onNavigate={setCurrentPage}>
      {currentPage === 'recompetes' ? <RecompetePage /> : <ForecastsPage />}
    </AnalysisLayout>
  );
}

export default App;
