import React, { useState } from 'react';
import { ArrowRight, FileText, FolderOpen, History, LayoutTemplate, Plus, Sparkles } from 'lucide-react';
import {
  GenerationHistoryItem,
  Language,
  NavSection,
  PRDDocument,
  PRDTemplate,
} from '../types/prd';
import { getCopy } from '../constants/i18n';
import { PRD_TEMPLATES } from '../constants/templates';

interface DashboardViewProps {
  language: Language;
  prds: PRDDocument[];
  history: GenerationHistoryItem[];
  onNavigate: (nav: NavSection) => void;
  onQuickCreate: (ideaText: string) => void;
  onQuickAutofill: (ideaText: string) => void;
  onOpenPRD: (prdId: string) => void;
  onUseTemplate: (template: PRDTemplate) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  language,
  prds,
  history,
  onNavigate,
  onQuickCreate,
  onQuickAutofill,
  onOpenPRD,
  onUseTemplate,
}) => {
  const copy = getCopy(language);
  const [quickIdea, setQuickIdea] = useState('');

  const totalSections = prds.reduce((acc, doc) => acc + doc.sections.length, 0);
  const recentPrds = prds.slice(0, 4);
  const featuredTemplates = PRD_TEMPLATES.slice(0, 4);
  const recentHistory = history.slice(0, 6);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickCreate(quickIdea.trim());
    setQuickIdea('');
  };

  return (
    <div className="space-y-8">
      {/* Hero & Quick Create PRD Widget */}
      <section className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-br from-blue-600/15 via-cyan-500/10 to-purple-600/15 blur-3xl"
        />
        <div className="relative max-w-3xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
            {copy.dashboard.heroTitle}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            {copy.dashboard.heroDesc}
          </p>

          <form onSubmit={handleQuickSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={quickIdea}
              onChange={(e) => setQuickIdea(e.target.value)}
              placeholder={copy.dashboard.quickCreatePlaceholder}
              className="flex-1 min-w-0 px-4 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onQuickAutofill(quickIdea.trim());
                  setQuickIdea('');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold border border-blue-500/40 bg-blue-600/10 text-blue-700 dark:text-cyan-300 hover:bg-blue-600/20 transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                {copy.dashboard.quickAutofillBtn}
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-sm transition-all whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                {copy.dashboard.quickCreateBtn}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 4-Column Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{copy.dashboard.metrics.totalPrds}</span>
            <FileText className="w-4 h-4 text-blue-500" />
          </div>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {prds.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{copy.dashboard.metrics.totalSections}</span>
            <FolderOpen className="w-4 h-4 text-cyan-500" />
          </div>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {totalSections}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{copy.dashboard.metrics.templatesCount}</span>
            <LayoutTemplate className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {PRD_TEMPLATES.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{copy.dashboard.metrics.historyCount}</span>
            <History className="w-4 h-4 text-purple-500" />
          </div>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {history.length}
          </p>
        </div>
      </section>

      {/* Main 2-Column Content: Recent Projects + Featured Templates */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {copy.dashboard.recentProjects}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              {copy.dashboard.viewAllLibrary}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentPrds.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">{copy.dashboard.emptyProjects}</p>
              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="mt-4 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 whitespace-nowrap"
              >
                {copy.nav.create}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {recentPrds.map((doc) => (
                <div key={doc.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {doc.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{doc.input.productCategory}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{doc.sections.length} Bagian</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {new Date(doc.updatedAt).toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US')}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenPRD(doc.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    {copy.dashboard.openEditor}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Available Templates */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {copy.dashboard.availableTemplates}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('templates')}
              className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              {copy.dashboard.viewAllTemplates}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {featuredTemplates.map((tpl) => (
              <div key={tpl.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <span className="truncate">{tpl.name}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {language === 'id' ? tpl.summaryId : tpl.summaryEn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onUseTemplate(tpl)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600/10 text-blue-700 dark:bg-blue-500/15 dark:text-cyan-300 hover:bg-blue-600/20 whitespace-nowrap shrink-0"
                >
                  {copy.dashboard.useTemplate}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Generation History Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800/80">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {copy.dashboard.generationHistory}
          </h2>
        </div>

        {recentHistory.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {copy.dashboard.emptyHistory}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-3 pr-4 font-medium">Produk</th>
                  <th className="py-3 pr-4 font-medium">Kategori</th>
                  <th className="py-3 pr-4 font-medium">Aksi</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 text-right font-medium">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {recentHistory.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100">
                      {item.productName}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400 text-xs">
                      {item.category}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300 text-xs">
                      {item.action}
                    </td>
                    <td className="py-2.5 pr-4 text-xs font-medium">
                      <span
                        className={
                          item.status === 'completed'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : item.status === 'partial'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }
                      >
                        {item.status === 'completed'
                          ? language === 'id'
                            ? 'Selesai'
                            : 'Completed'
                          : item.status === 'partial'
                          ? language === 'id'
                            ? 'Sebagian'
                            : 'Partial'
                          : language === 'id'
                          ? 'Gagal'
                          : 'Failed'}
                      </span>
                    </td>
                    <td className="py-2.5 text-right text-xs text-slate-500 dark:text-slate-400 tabular-nums font-mono">
                      {new Date(item.createdAt).toLocaleString(language === 'id' ? 'id-ID' : 'en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
