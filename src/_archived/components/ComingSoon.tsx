import React from 'react';
import { Sparkles } from 'lucide-react';

interface ComingSoonProps {
  title: string;
  description: string;
  checklist?: string[];
}

export const ComingSoon: React.FC<ComingSoonProps> = ({
  title,
  description,
  checklist = [],
}) => {
  return (
    <div className="rounded-3xl border border-dashed border-white/15 bg-white/5 p-8 text-slate-200">
      <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1 text-xs uppercase tracking-[0.4em] text-blue-200">
        <Sparkles size={14} />
        In development
      </div>
      <h2 className="text-2xl font-semibold text-white">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm text-slate-300">{description}</p>
      {checklist.length > 0 && (
        <ul className="mt-4 space-y-2 text-sm text-slate-300">
          {checklist.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-1 h-2 w-2 rounded-full bg-blue-400" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
