import React, { useState, KeyboardEvent } from 'react';

interface TagInputProps {
  label: string;
  tags: string[];
  onTagsChange: (newTags: string[]) => void;
  placeholder?: string;
  validationRegex?: RegExp;
  validationError?: string;
}

export const TagInput: React.FC<TagInputProps> = ({
  label,
  tags,
  onTagsChange,
  placeholder,
  validationRegex,
  validationError,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      const newTag = inputValue.trim();

      if (newTag) {
        if (validationRegex && !validationRegex.test(newTag)) {
          setError(validationError || 'Invalid format');
          return;
        }

        if (!tags.includes(newTag)) {
          onTagsChange([...tags, newTag]);
        }
        setInputValue('');
        setError(null);
      }
    }
  };

  const removeTag = (tagToRemove: string) => {
    onTagsChange(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-600">{label}</label>
      <div className="mt-1 flex flex-wrap items-center gap-2 p-2 rounded-md border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
        {tags.map(tag => (
          <span key={tag} className="flex items-center gap-1 bg-blue-50 border border-blue-200 text-blue-700 text-sm font-medium px-2 py-1 rounded-full">
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="text-slate-500 hover:text-slate-800"
              aria-label={`Remove ${tag}`}
            >
              &times;
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="bg-transparent text-slate-900 outline-none flex-grow"
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
};
