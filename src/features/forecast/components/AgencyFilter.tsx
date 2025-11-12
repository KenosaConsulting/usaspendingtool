import React, { useState, useEffect, useMemo } from 'react';
import { CollapsibleSection } from './CollapsibleSection';
import { fetchAgencies } from '../api';
import type { AgencyOption } from '../types';

interface AgencyFilterProps {
  selectedAgencies: string[];
  onChange: (agencies: string[]) => void;
}

export const AgencyFilter: React.FC<AgencyFilterProps> = ({ selectedAgencies, onChange }) => {
  const [agencies, setAgencies] = useState<AgencyOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const loadAgencies = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAgencies();
        setAgencies(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load agencies');
      } finally {
        setLoading(false);
      }
    };

    loadAgencies();
  }, []);

  const filteredAgencies = useMemo(() => {
    if (!searchTerm) return agencies;
    const term = searchTerm.toLowerCase();
    return agencies.filter((agency) => agency.label.toLowerCase().includes(term));
  }, [agencies, searchTerm]);

  const handleToggle = (agencyLabel: string) => {
    if (selectedAgencies.includes(agencyLabel)) {
      onChange(selectedAgencies.filter((a) => a !== agencyLabel));
    } else {
      onChange([...selectedAgencies, agencyLabel]);
    }
  };

  const handleSelectAll = () => {
    if (selectedAgencies.length === agencies.length) {
      onChange([]);
    } else {
      onChange(agencies.map((a) => a.label));
    }
  };

  const totalOpportunities = useMemo(() => {
    return agencies.reduce((sum, agency) => sum + agency.value, 0);
  }, [agencies]);

  const selectedOpportunities = useMemo(() => {
    return agencies
      .filter((agency) => selectedAgencies.includes(agency.label))
      .reduce((sum, agency) => sum + agency.value, 0);
  }, [agencies, selectedAgencies]);

  return (
    <CollapsibleSection title="Filter by Agency" defaultOpen={false}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-600">
            {selectedAgencies.length === 0
              ? `All agencies (${agencies.length}) - ${totalOpportunities.toLocaleString()} opportunities`
              : `${selectedAgencies.length} of ${agencies.length} agencies selected - ${selectedOpportunities.toLocaleString()} opportunities`}
          </p>
          <button
            type="button"
            onClick={handleSelectAll}
            className="text-sm font-medium text-blue-600 hover:text-blue-700 transition"
          >
            {selectedAgencies.length === agencies.length ? 'Deselect All' : 'Select All'}
          </button>
        </div>

        {loading && (
          <div className="text-center py-4">
            <p className="text-sm text-slate-500">Loading agencies...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {!loading && !error && (
          <>
            <div>
              <input
                type="text"
                placeholder="Search agencies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>

            <div className="max-h-96 overflow-y-auto border border-slate-200 rounded-lg">
              <div className="divide-y divide-slate-100">
                {filteredAgencies.length === 0 ? (
                  <div className="p-4 text-center text-sm text-slate-500">
                    No agencies match your search
                  </div>
                ) : (
                  filteredAgencies.map((agency) => (
                    <label
                      key={agency.label}
                      className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 cursor-pointer transition"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <input
                          type="checkbox"
                          checked={selectedAgencies.includes(agency.label)}
                          onChange={() => handleToggle(agency.label)}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                        />
                        <span className="text-sm text-slate-900">{agency.label}</span>
                      </div>
                      <span className="text-xs font-medium text-slate-500 ml-2">
                        {agency.value.toLocaleString()}
                      </span>
                    </label>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </CollapsibleSection>
  );
};
