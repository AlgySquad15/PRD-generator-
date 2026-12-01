import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  Copy,
  Download,
  History,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { AITransformAction, Language, PRDDocument } from '../types/prd';
import { getCopy } from '../constants/i18n';
import { apiService } from '../services/apiService';
import {
  buildFullPRDMarkdown,
  exportMarkdownString,
  exportMarkdownToPDF,
  exportToDocx,
  exportToMarkdown,
  exportToPDF,
} from '../utils/exportService';
import { renderSafeMarkdown } from '../utils/markdown';

interface PRDEditorViewProps {
  language: Language;
  doc: PRDDocument | null;
  autosaveEnabled: boolean;
  onUpdateDocument: (next: PRDDocument) => void;
  onGoToLibrary: () => void;
  onNotify: (title: string, body: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

type EditorTab = 'document' | 'ai_tools' | 'versions' | 'gaps';
type ViewMode = 'edit' | 'split' | 'preview';

export const PRDEditorView: React.FC<PRDEditorViewProps> = ({
  language,
  doc,
  autosaveEnabled,
  onUpdateDocument,
  onGoToLibrary,
  onNotify,
}) => {
  const copy = getCopy(language);
  const [activeSectionNum, setActiveSectionNum] = useState<number>(1);
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [activeTab, setActiveTab] = useState<EditorTab>('document');
  const [searchQuery, setSearchQuery] = useState('');
  const [regenInstruction, setRegenInstruction] = useState('');
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  // AI Toolbox state
  const [aiRunningAction, setAiRunningAction] = useState<AITransformAction | null>(null);
  const [aiToolResult, setAiToolResult] = useState<{ action: AITransformAction; text: string } | null>(null);
  const [aiNotes, setAiNotes] = useState('');

  const filteredSections = useMemo(() => {
    if (!doc) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return doc.sections;
    return doc.sections.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.content.toLowerCase().includes(q) ||
        String(s.number).includes(q)
    );
  }, [doc, searchQuery]);

  if (!doc) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-12 text-center max-w-xl mx-auto mt-8">
        <p className="text-sm text-slate-600 dark:text-slate-400">{copy.editor.noDocSelected}</p>
        <button
          type="button"
          onClick={onGoToLibrary}
          className="mt-4 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700"
        >
          {copy.editor.goToLibrary}
        </button>
      </div>
    );
  }

  const activeSection =
    doc.sections.find((s) => s.number === activeSectionNum) || doc.sections[0];

  const handleSectionContentChange = (newContent: string) => {
    const now = new Date().toISOString();
    const updatedSections = doc.sections.map((s) =>
      s.number === activeSection.number ? { ...s, content: newContent, updatedAt: now } : s
    );
    onUpdateDocument({
      ...doc,
      sections: updatedSections,
      updatedAt: now,
    });
  };

  const handleSaveSnapshot = () => {
    const now = new Date().toISOString();
    const label =
      language === 'id'
        ? `Versi v1.${doc.versions.length} (${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })})`
        : `Snapshot v1.${doc.versions.length} (${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })})`;

    onUpdateDocument({
      ...doc,
      versions: [
        {
          id: `ver_${Date.now()}`,
          label,
          createdAt: now,
          sections: doc.sections.map((s) => ({ ...s })),
        },
        ...doc.versions,
      ],
      updatedAt: now,
    });
    onNotify(
      language === 'id' ? 'Versi Tersimpan' : 'Version Saved',
      label,
      'success'
    );
  };

  const handleRestoreVersion = (versionId: string) => {
    const found = doc.versions.find((v) => v.id === versionId);
    if (!found) return;
    const now = new Date().toISOString();
    onUpdateDocument({
      ...doc,
      sections: found.sections.map((s) => ({ ...s })),
      updatedAt: now,
    });
    onNotify(
      language === 'id' ? 'Versi Dipulihkan' : 'Version Restored',
      found.label,
      'info'
    );
    setActiveTab('document');
  };

  const handleRegenerateSection = async () => {
    setIsRegenerating(true);
    try {
      const res = await apiService.regenerateSection({
        input: doc.input,
        sectionNumber: activeSection.number,
        sectionTitle: activeSection.title,
        currentContent: activeSection.content,
        instruction: regenInstruction,
        language,
      });
      handleSectionContentChange(res.content);
      setRegenInstruction('');
      onNotify(
        language === 'id' ? 'Bagian Diperbarui' : 'Section Regenerated',
        `${activeSection.number}. ${activeSection.title}`,
        'success'
      );
    } catch (err) {
      onNotify(
        language === 'id' ? 'Gagal Regenerasi' : 'Regeneration Failed',
        err instanceof Error ? err.message : 'Error',
        'error'
      );
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleRunAITool = async (action: AITransformAction) => {
    setAiRunningAction(action);
    try {
      const contextContent =
        action === 'improve' || action === 'expand' || action === 'simplify'
          ? `Section ${activeSection.number}: ${activeSection.title}\n\n${activeSection.content}`
          : buildFullPRDMarkdown(doc, language).slice(0, 14000);

      const res = await apiService.transformPRD({
        action,
        input: doc.input,
        content: contextContent,
        notes: aiNotes,
        language,
      });
      setAiToolResult({ action, text: res.result });
      onNotify(
        language === 'id' ? 'Analisis AI Selesai' : 'AI Tool Completed',
        action.replace('_', ' ').toUpperCase(),
        'success'
      );
    } catch (err) {
      onNotify(
        language === 'id' ? 'Proses AI Gagal' : 'AI Tool Failed',
        err instanceof Error ? err.message : 'Error',
        'error'
      );
    } finally {
      setAiRunningAction(null);
    }
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onNotify('Copy failed', 'Clipboard permission denied', 'warning');
    }
  };

  const handleExport = async (format: 'md' | 'pdf' | 'docx') => {
    setExportMenuOpen(false);
    try {
      if (format === 'md') exportToMarkdown(doc, language);
      else if (format === 'pdf') exportToPDF(doc, language);
      else await exportToDocx(doc, language);

      onNotify(
        language === 'id' ? 'Dokumen Diekspor' : 'Document Exported',
        `${doc.title} (.${format})`,
        'success'
      );
    } catch (err) {
      onNotify(
        language === 'id' ? 'Ekspor Gagal' : 'Export Failed',
        err instanceof Error ? err.message : 'Export error',
        'error'
      );
    }
  };

  const aiActions: Array<{ id: AITransformAction; labelId: string; labelEn: string }> = [
    { id: 'improve', labelId: 'Perbaiki PRD (Bagian Aktif)', labelEn: 'Improve Active Section' },
    { id: 'expand', labelId: 'Perluas Kebutuhan', labelEn: 'Expand Requirements' },
    { id: 'simplify', labelId: 'Sederhanakan Bahasa Teknis', labelEn: 'Simplify Technical Language' },
    { id: 'analyze', labelId: 'Analisis Ide Produk', labelEn: 'Analyze Product Idea' },
    { id: 'missing', labelId: 'Temukan Kebutuhan yang Hilang', labelEn: 'Find Missing Requirements' },
    { id: 'user_stories', labelId: 'Buat User Stories', labelEn: 'Generate User Stories' },
    { id: 'database_schema', labelId: 'Buat Skema Database', labelEn: 'Generate Database Schema' },
    { id: 'api_docs', labelId: 'Buat Dokumentasi API', labelEn: 'Generate API Documentation' },
    { id: 'dev_tasks', labelId: 'Buat Tugas Pengembangan', labelEn: 'Generate Development Tasks' },
    { id: 'tech_specs', labelId: 'Buat Spesifikasi Teknis', labelEn: 'Generate Technical Specs' },
  ];

  return (
    <div className="space-y-4">
      {/* Editor Command Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <input
            type="text"
            value={doc.title}
            onChange={(e) =>
              onUpdateDocument({ ...doc, title: e.target.value, updatedAt: new Date().toISOString() })
            }
            aria-label="Document title"
            className="font-display text-lg font-bold text-slate-900 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-blue-500 focus:outline-none w-full max-w-md truncate"
          />
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{autosaveEnabled ? copy.editor.autosaveOn : 'Manual Save'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums font-mono">
              {copy.editor.savedAt}{' '}
              {new Date(doc.updatedAt).toLocaleTimeString(language === 'id' ? 'id-ID' : 'en-US')}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Sub-Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#060B18] border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('document')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                activeTab === 'document'
                  ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Editor
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ai_tools')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap inline-flex items-center gap-1 ${
                activeTab === 'ai_tools'
                  ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" />
              AI Tools
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('gaps')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap inline-flex items-center gap-1 ${
                activeTab === 'gaps'
                  ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              {language === 'id' ? 'Asumsi' : 'Gaps'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('versions')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap inline-flex items-center gap-1 ${
                activeTab === 'versions'
                  ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span className="tabular-nums">{doc.versions.length}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            {copy.editor.saveVersion}
          </button>

          <button
            type="button"
            onClick={() => handleCopy(buildFullPRDMarkdown(doc, language), 'full')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {copiedId === 'full' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copy.editor.copyFull}
          </button>

          {/* Direct Save Format Buttons + Export Dropdown */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleExport('pdf')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              {language === 'id' ? 'Simpan PDF' : 'Save PDF'}
            </button>

            <button
              type="button"
              onClick={() => handleExport('md')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-blue-500/40 bg-blue-600/10 text-blue-700 dark:text-cyan-300 hover:bg-blue-600/20 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              {language === 'id' ? 'Simpan MD' : 'Save MD'}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setExportMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                DOCX
              </button>

              {exportMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white dark:bg-[#0D162B] border border-slate-200 dark:border-slate-800 shadow-2xl py-1.5 z-40">
                  <button
                    type="button"
                    onClick={() => handleExport('pdf')}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    PDF Document (.pdf)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport('md')}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Markdown (.md)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport('docx')}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Microsoft Word (.docx)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Editor Workspace */}
      {activeTab === 'document' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Outline Rail */}
          <aside className="lg:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-3 flex flex-col max-h-[75vh]">
            <div className="relative mb-3">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.editor.searchInDoc}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="overflow-y-auto space-y-1 pr-1 flex-1">
              {filteredSections.map((sec) => {
                const isSelected = sec.number === activeSection.number;
                return (
                  <button
                    key={sec.number}
                    type="button"
                    onClick={() => setActiveSectionNum(sec.number)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-start gap-2 ${
                      isSelected
                        ? 'bg-blue-600/10 text-blue-700 dark:bg-blue-500/20 dark:text-cyan-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <span className="font-mono tabular-nums shrink-0 opacity-75">
                      {String(sec.number).padStart(2, '0')}.
                    </span>
                    <span className="line-clamp-2">{sec.title}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Section Editor & Preview */}
          <section className="lg:col-span-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800/80">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {activeSection.number}. {activeSection.title}
              </h2>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#060B18] border border-slate-200 dark:border-slate-800">
                  {(['edit', 'split', 'preview'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setViewMode(mode)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                        viewMode === mode
                          ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {copy.editor.viewModes[mode]}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(`## ${activeSection.number}. ${activeSection.title}\n\n${activeSection.content}`, 'sec')
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  {copiedId === 'sec' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copy.editor.copySection}
                </button>
              </div>
            </div>

            {/* Section AI Regeneration Bar */}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={regenInstruction}
                onChange={(e) => setRegenInstruction(e.target.value)}
                placeholder={copy.editor.regenInstructionPlaceholder}
                className="flex-1 px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                disabled={isRegenerating}
                onClick={handleRegenerateSection}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {isRegenerating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                {copy.editor.regenerateSection}
              </button>
            </div>

            {/* Split / Edit / Preview Panes */}
            <div
              className={`grid gap-4 ${
                viewMode === 'split' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {(viewMode === 'edit' || viewMode === 'split') && (
                <textarea
                  value={activeSection.content}
                  onChange={(e) => handleSectionContentChange(e.target.value)}
                  rows={20}
                  aria-label="Section markdown editor"
                  className="w-full h-[520px] p-4 rounded-xl font-mono text-xs sm:text-sm leading-relaxed bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                />
              )}

              {(viewMode === 'preview' || viewMode === 'split') && (
                <div
                  className="h-[520px] overflow-y-auto p-5 rounded-xl bg-slate-50/70 dark:bg-[#060B18]/70 border border-slate-200 dark:border-slate-800 prd-prose"
                  dangerouslySetInnerHTML={{
                    __html: renderSafeMarkdown(
                      activeSection.content ||
                        (language === 'id' ? '_Bagian ini masih kosong._' : '_This section is empty._')
                    ),
                  }}
                />
              )}
            </div>
          </section>
        </div>
      )}

      {/* AI Toolbox Tab */}
      {activeTab === 'ai_tools' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {copy.editor.aiToolbox}
            </h2>
            <textarea
              rows={2}
              value={aiNotes}
              onChange={(e) => setAiNotes(e.target.value)}
              placeholder={
                language === 'id'
                  ? 'Catatan fokus tambahan untuk AI (opsional)...'
                  : 'Optional focus instruction for AI...'
              }
              className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100"
            />
            <div className="space-y-2">
              {aiActions.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  disabled={aiRunningAction !== null}
                  onClick={() => handleRunAITool(act.id)}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg text-xs font-medium text-left border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-500/50 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 disabled:opacity-50 transition-colors"
                >
                  <span>{language === 'id' ? act.labelId : act.labelEn}</span>
                  {aiRunningAction === act.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500 shrink-0" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6">
            {!aiToolResult ? (
              <div className="py-20 text-center text-sm text-slate-500 dark:text-slate-400">
                {language === 'id'
                  ? 'Pilih salah satu alat AI di sebelah kiri untuk menganalisis, menyempurnakan, atau menghasilkan artefak teknis PRD.'
                  : 'Select an AI engineering tool on the left to analyze, refine, or generate technical PRD artifacts.'}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-white uppercase">
                    {aiToolResult.action.replace('_', ' ')}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        exportMarkdownToPDF(
                          `${doc.title} - ${aiToolResult.action.replace('_', ' ').toUpperCase()}`,
                          'HARRISDEV AI Engineering Output',
                          aiToolResult.text,
                          language
                        );
                        onNotify(
                          language === 'id' ? 'Disimpan ke PDF' : 'Saved as PDF',
                          `${doc.title} (.pdf)`,
                          'success'
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Download className="w-3.5 h-3.5" />
                      PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        exportMarkdownString(
                          `${doc.title}-${aiToolResult.action}`,
                          aiToolResult.text
                        );
                        onNotify(
                          language === 'id' ? 'Disimpan ke MD' : 'Saved as MD',
                          `${doc.title} (.md)`,
                          'success'
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Download className="w-3.5 h-3.5" />
                      MD
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(aiToolResult.text, 'ai_res')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                    >
                      {copiedId === 'ai_res' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      {copy.assistant.copyOutput}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleSectionContentChange(aiToolResult.text);
                        setActiveTab('document');
                        onNotify(
                          language === 'id' ? 'Diterapkan ke Editor' : 'Applied to Editor',
                          `${activeSection.number}. ${activeSection.title}`,
                          'success'
                        );
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700"
                    >
                      {copy.editor.applyToSection} (#{activeSection.number})
                    </button>
                  </div>
                </div>
                <div
                  className="prd-prose max-h-[560px] overflow-y-auto pr-2"
                  dangerouslySetInnerHTML={{ __html: renderSafeMarkdown(aiToolResult.text) }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Gaps & Assumptions Tab */}
      {activeTab === 'gaps' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
              {copy.editor.missingInfoTitle}
            </h2>
            {doc.missingInformation.length === 0 ? (
              <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
                {language === 'id' ? 'Tidak ada celah informasi kritis yang tercatat.' : 'No critical missing information recorded.'}
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {doc.missingInformation.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
              {copy.editor.assumptionsTitle}
            </h2>
            {doc.assumptions.length === 0 ? (
              <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
                {language === 'id' ? 'Tidak ada asumsi tambahan yang tercatat.' : 'No additional assumptions recorded.'}
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {doc.assumptions.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* Version History Tab */}
      {activeTab === 'versions' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white pb-4 border-b border-slate-100 dark:border-slate-800">
            {copy.editor.versionsHistory}
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {doc.versions.map((ver) => (
              <div key={ver.id} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{ver.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                    {new Date(ver.createdAt).toLocaleString(language === 'id' ? 'id-ID' : 'en-US')} ·{' '}
                    {ver.sections.length} {language === 'id' ? 'Bagian' : 'Sections'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRestoreVersion(ver.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {copy.editor.restoreVersion}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
