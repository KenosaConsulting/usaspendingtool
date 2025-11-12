import React, { useState } from 'react';
import { UploadIcon, ProcessIcon } from './icons';

interface FileUploadProps {
  onFileChange: (file: File | null) => void;
  onProcess: () => void;
  isProcessing: boolean;
  disabled: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileChange, onProcess, isProcessing, disabled }) => {
  const [fileName, setFileName] = useState<string>('');

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
      onFileChange(file);
    } else {
      setFileName('');
      onFileChange(null);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <label className="relative w-full sm:w-2/3 cursor-pointer border border-slate-200 bg-white hover:border-blue-400 text-slate-800 font-bold py-3 px-4 rounded-lg transition duration-300 text-center">
        <div className="flex items-center justify-center gap-2">
            <UploadIcon />
            <span>{fileName || 'Select a PDF File'}</span>
        </div>
        <input
            type="file"
            className="hidden"
            accept=".pdf"
            onChange={handleFileSelect}
            disabled={disabled}
        />
      </label>
      <button
        onClick={onProcess}
        disabled={disabled || !fileName}
        className="w-full sm:w-1/3 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300 transform hover:scale-105 disabled:transform-none"
      >
        <ProcessIcon />
        {isProcessing ? 'Extracting...' : 'Extract Data'}
      </button>
    </div>
  );
};
