import React from 'react';
import type { Contractor } from '../types';
import { TagInput } from './ManualNaicsInput';
import { ProcessIcon } from './icons';

interface EditableDataFormProps {
  contractorData: Contractor;
  onDataChange: (newData: Contractor) => void;
  onRunMatch: () => void;
  isMatching: boolean;
  selectionCount: number;
}

export const EditableDataForm: React.FC<EditableDataFormProps> = ({ contractorData, onDataChange, onRunMatch, isMatching, selectionCount }) => {

  const handleChange = (field: keyof Contractor, value: any) => {
    onDataChange({ ...contractorData, [field]: value });
  };

  const getButtonText = () => {
    if (isMatching) return 'Matching...';
    if (selectionCount > 0) return `Run Match Against ${selectionCount} Selected Agencies`;
    return 'Run Match with This Data';
  }

  return (
    <div className="bg-white shadow-xl rounded-lg overflow-hidden border border-slate-200 animate-fade-in">
      <div className="px-4 py-4 sm:px-6">
        <h3 className="text-lg leading-6 font-bold text-slate-800">
          Review & Edit Extracted Data
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          The AI has extracted the following data. Please verify and edit it for accuracy before running the match.
        </p>
      </div>
      <div className="border-t border-slate-200 px-4 py-4 sm:px-6 space-y-6">
        <div>
            <label htmlFor="companyName" className="block text-sm font-medium text-slate-600">Company Name</label>
            <input
                type="text"
                id="companyName"
                value={contractorData.companyName}
                onChange={(e) => handleChange('companyName', e.target.value)}
                className="mt-1 block w-full bg-white text-slate-900 px-3 py-2 rounded-md border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            />
        </div>

        <div>
            <label htmlFor="coreCapabilities" className="block text-sm font-medium text-slate-600">Core Capabilities Summary</label>
            <textarea
                id="coreCapabilities"
                rows={4}
                value={contractorData.coreCapabilities}
                onChange={(e) => handleChange('coreCapabilities', e.target.value)}
                className="mt-1 block w-full bg-white text-slate-900 px-3 py-2 rounded-md border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            />
        </div>

        <div>
            <label htmlFor="clearanceLevel" className="block text-sm font-medium text-slate-600">Security Clearance</label>
            <select
                id="clearanceLevel"
                value={contractorData.clearanceLevel}
                onChange={(e) => handleChange('clearanceLevel', e.target.value)}
                className="mt-1 block w-full bg-white text-slate-900 px-3 py-2 rounded-md border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            >
                <option>None</option>
                <option>Public Trust</option>
                <option>Secret</option>
                <option>Top Secret</option>
            </select>
        </div>

        <TagInput
          label="NAICS Codes"
          tags={contractorData.naicsCodes}
          onTagsChange={(newTags) => handleChange('naicsCodes', newTags)}
          placeholder="Enter a 6-digit code..."
          validationRegex={/^\d{6}$/}
          validationError="NAICS must be 6 digits."
        />

        <TagInput
          label="Certifications"
          tags={contractorData.certifications}
          onTagsChange={(newTags) => handleChange('certifications', newTags)}
          placeholder="Enter a certification (e.g., SDVOSB)..."
        />

        <TagInput
          label="Keywords"
          tags={contractorData.keywords}
          onTagsChange={(newTags) => handleChange('keywords', newTags)}
          placeholder="Enter a keyword (e.g., Cybersecurity)..."
        />

      </div>
       <div className="bg-slate-50 px-4 py-4 sm:px-6 border-t border-slate-200">
         <button
           onClick={onRunMatch}
           disabled={isMatching}
           className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300 transform hover:scale-105 disabled:transform-none"
         >
           <ProcessIcon />
           {getButtonText()}
         </button>
       </div>
    </div>
  );
};
