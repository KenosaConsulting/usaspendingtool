import React, { useState, useMemo } from 'react';
import type { ForecastOpportunity } from '../types';
import { ForecastOpportunityDetail } from './ForecastOpportunityDetail';

interface ForecastsTableProps {
  opportunities: ForecastOpportunity[];
  agencyFilter?: string[];
}

type SortField = 'Opportunity ID' | 'Requirement Title' | 'Agency' | 'NAICS Code' | 'Value Min (Millions)' | 'Solicitation Date' | 'Award Date';
type SortDirection = 'asc' | 'desc';

const formatCurrency = (value?: number | null) => {
  if (value === null || value === undefined) return '—';
  return `$${value.toFixed(1)}M`;
};

const formatDate = (value?: string | null) => {
  if (!value) return 'TBD';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'TBD';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const ForecastsTable: React.FC<ForecastsTableProps> = ({ opportunities, agencyFilter = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('Solicitation Date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOpportunity, setSelectedOpportunity] = useState<ForecastOpportunity | null>(null);

  const filteredAndSortedOpportunities = useMemo(() => {
    let filtered = opportunities;

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter((opp) => {
        const title = opp['Requirement Title']?.toLowerCase() || '';
        const description = opp['Requirement Description']?.toLowerCase() || '';
        return title.includes(term) || description.includes(term);
      });
    }

    // Filter by agency
    if (agencyFilter.length > 0) {
      filtered = filtered.filter((opp) => {
        return agencyFilter.includes(opp['Agency']);
      });
    }

    const sorted = [...filtered].sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      if (sortField === 'Solicitation Date' || sortField === 'Award Date') {
        aValue = aValue ? new Date(aValue).getTime() : 0;
        bValue = bValue ? new Date(bValue).getTime() : 0;
      }

      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return sorted;
  }, [opportunities, searchTerm, sortField, sortDirection, agencyFilter]);

  const totalPages = Math.ceil(filteredAndSortedOpportunities.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedOpportunities = filteredAndSortedOpportunities.slice(startIndex, startIndex + pageSize);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return (
        <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }
    return sortDirection === 'asc' ? (
      <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    ) : (
      <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    );
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  if (opportunities.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-500">
        No forecast opportunities available
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 w-full sm:max-w-md">
          <input
            type="text"
            placeholder="Search by title or description..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          />
        </div>
        <div className="text-sm text-slate-600">
          Showing {startIndex + 1}-{Math.min(startIndex + pageSize, filteredAndSortedOpportunities.length)} of {filteredAndSortedOpportunities.length.toLocaleString()} opportunities
        </div>
      </div>

      <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
        <div className="overflow-x-auto max-h-[calc(100vh-400px)]">
          <table className="w-full border-collapse text-sm min-w-[1400px]">
            <thead className="sticky top-0 z-10 text-xs uppercase tracking-wide text-slate-500 shadow-sm">
              <tr>
                <th scope="col" className="px-3 py-3 text-left font-semibold w-32 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => handleSort('Opportunity ID')}
                    className="flex items-center gap-1 hover:text-slate-700"
                  >
                    ID {getSortIcon('Opportunity ID')}
                  </button>
                </th>
                <th scope="col" className="px-3 py-3 text-left font-semibold w-80 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => handleSort('Requirement Title')}
                    className="flex items-center gap-1 hover:text-slate-700"
                  >
                    Title {getSortIcon('Requirement Title')}
                  </button>
                </th>
                <th scope="col" className="px-3 py-3 text-left font-semibold w-48 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => handleSort('Agency')}
                    className="flex items-center gap-1 hover:text-slate-700"
                  >
                    Agency {getSortIcon('Agency')}
                  </button>
                </th>
                <th scope="col" className="px-3 py-3 text-left font-semibold w-28 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => handleSort('NAICS Code')}
                    className="flex items-center gap-1 hover:text-slate-700"
                  >
                    NAICS {getSortIcon('NAICS Code')}
                  </button>
                </th>
                <th scope="col" className="px-3 py-3 text-right font-semibold w-44 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => handleSort('Value Min (Millions)')}
                    className="flex items-center gap-1 hover:text-slate-700 ml-auto"
                  >
                    Value Range {getSortIcon('Value Min (Millions)')}
                  </button>
                </th>
                <th scope="col" className="px-3 py-3 text-left font-semibold w-32 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => handleSort('Solicitation Date')}
                    className="flex items-center gap-1 hover:text-slate-700"
                  >
                    Solicitation {getSortIcon('Solicitation Date')}
                  </button>
                </th>
                <th scope="col" className="px-3 py-3 text-left font-semibold w-32 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => handleSort('Award Date')}
                    className="flex items-center gap-1 hover:text-slate-700"
                  >
                    Award Date {getSortIcon('Award Date')}
                  </button>
                </th>
                <th scope="col" className="px-3 py-3 text-left font-semibold w-36 hidden lg:table-cell bg-slate-50">
                  Set Aside
                </th>
                <th scope="col" className="px-3 py-3 text-left font-semibold w-36 hidden xl:table-cell bg-slate-50">
                  Procurement
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedOpportunities.map((opp) => (
                <tr
                  key={opp['Opportunity ID']}
                  onClick={() => setSelectedOpportunity(opp)}
                  className="bg-white hover:bg-slate-50 transition cursor-pointer"
                >
                  <td className="px-3 py-3 align-top">
                    <p className="text-xs text-slate-900 font-mono truncate">{opp['Opportunity ID']}</p>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <p className="font-semibold text-slate-900 leading-snug line-clamp-2">
                      {opp['Requirement Title']}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <p className="font-medium text-slate-900 truncate">{opp['Agency']}</p>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <p className="font-semibold text-slate-900 truncate">
                      {opp['NAICS Code'] || '—'}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top text-right">
                    <p className="font-semibold text-slate-900 text-xs whitespace-nowrap">
                      {formatCurrency(opp['Value Min (Millions)'])} - {formatCurrency(opp['Value Max (Millions)'])}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <p className="font-medium text-slate-900 whitespace-nowrap text-xs">
                      {formatDate(opp['Solicitation Date'])}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <p className="font-medium text-slate-900 whitespace-nowrap text-xs">
                      {formatDate(opp['Award Date'])}
                    </p>
                  </td>
                  <td className="px-3 py-3 align-top hidden lg:table-cell">
                    <p className="font-medium text-slate-900 truncate">{opp['Set Aside'] || 'None'}</p>
                  </td>
                  <td className="px-3 py-3 align-top hidden xl:table-cell">
                    <p className="font-medium text-slate-900 truncate">{opp['Procurement Method'] || '—'}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white border border-slate-200 rounded-lg px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-600">Rows per page:</span>
          <select
            value={pageSize}
            onChange={(e) => handlePageSizeChange(Number(e.target.value))}
            className="px-2 py-1 border border-slate-200 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          >
            <option value={50}>50</option>
            <option value={100}>100</option>
            <option value={250}>250</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-slate-700"
          >
            First
          </button>
          <button
            type="button"
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-slate-700"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600 px-2">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-slate-700"
          >
            Next
          </button>
          <button
            type="button"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-slate-700"
          >
            Last
          </button>
        </div>
      </div>

      {/* Detail Sidebar */}
      <ForecastOpportunityDetail
        opportunity={selectedOpportunity}
        onClose={() => setSelectedOpportunity(null)}
      />
    </div>
  );
};
