import React from 'react';
import { Command, Search, Sparkles } from 'lucide-react';

const QUICK_CHIPS = [
  'Show DHS awards expiring in 90 days',
  'High value recompetes',
  'SDVOSB only',
  'Expiring this quarter',
];

export const CommandBar: React.FC = () => {
  const [query, setQuery] = React.useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    // Placeholder for future NLQ/command handling.
    console.info('Command palette query:', query);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] uppercase tracking-[0.3em] text-slate-500">
          <Command size={14} />
          CMD
        </span>
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search or ask e.g. “contracts expiring in 90 days over $5M”"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-10 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#008cff] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full border border-transparent bg-gradient-to-r from-[#4cbfff] to-[#008cff] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white shadow"
        >
          <Sparkles size={14} />
          Run
        </button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            className="rounded-full border border-slate-200 px-3 py-1 text-[11px] text-slate-600 transition hover:border-[#008cff]"
            onClick={() => setQuery(chip)}
          >
            {chip}
          </button>
        ))}
      </div>
    </section>
  );
};

export default CommandBar;
