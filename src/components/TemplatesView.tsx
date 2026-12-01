import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { Language, PRDTemplate } from '../types/prd';
import { getCopy } from '../constants/i18n';
import { PRD_TEMPLATES } from '../constants/templates';

interface TemplatesViewProps {
  language: Language;
  onUseTemplate: (template: PRDTemplate) => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({ language, onUseTemplate }) => {
  const copy = getCopy(language);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return PRD_TEMPLATES;
    return PRD_TEMPLATES.filter((t) => {
      const summary = language === 'id' ? t.summaryId : t.summaryEn;
      return (
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        summary.toLowerCase().includes(q)
      );
    });
  }, [search, language]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {copy.templates.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {copy.templates.subtitle}
          </p>
        </div>

        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={copy.templates.searchPlaceholder}
            className="w-full pl-9 pr-4 py-2 rounded-lg text-sm bg-white dark:bg-[#0B1325] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((tpl) => {
          const summary = language === 'id' ? tpl.summaryId : tpl.summaryEn;
          const highlights = language === 'id' ? tpl.highlightsId : tpl.highlightsEn;

          return (
            <article
              key={tpl.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6 hover:border-blue-500/40 transition-colors"
            >
              <div>
                <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">{tpl.category}</p>
                <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {tpl.name}
                </h2>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {summary}
                </p>

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/70 text-xs text-slate-500 dark:text-slate-400 space-y-1">
                  {highlights.map((h) => (
                    <div key={h} className="truncate">
                      · {h}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/70 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {tpl.input.platforms.join(' / ')}
                </span>
                <button
                  type="button"
                  onClick={() => onUseTemplate(tpl)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 whitespace-nowrap shrink-0"
                >
                  {copy.templates.useTemplate}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
