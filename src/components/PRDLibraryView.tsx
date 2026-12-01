import React, { useMemo, useState } from 'react';
import {
  Copy,
  Download,
  ExternalLink,
  FileEdit,
  FileText,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Language, PlatformType, PRDDocument } from '../types/prd';
import { getCopy } from '../constants/i18n';
import { GoogleAuthUser } from '../services/googleAuthService';
import {
  GoogleDocReadResult,
  GoogleDocsAuthError,
  readGoogleDoc,
} from '../services/googleDocsService';
import { exportToDocx, exportToMarkdown, exportToPDF } from '../utils/exportService';
import { ConfirmModal } from './ConfirmModal';
import { GoogleSignInButton } from './GoogleSignInButton';

interface PRDLibraryViewProps {
  language: Language;
  prds: PRDDocument[];
  googleUser: GoogleAuthUser | null;
  googleAccessToken: string | null;
  needsGoogleAuth: boolean;
  isGoogleLoggingIn: boolean;
  onGoogleLogin: () => void;
  onGoogleAuthExpired: () => void;
  onImportGoogleDocToLibrary: (docResult: GoogleDocReadResult) => void;
  onAutofillFromGoogleDoc: (docResult: GoogleDocReadResult) => void;
  onOpenPRD: (prdId: string) => void;
  onDuplicatePRD: (prdId: string) => void;
  onDeletePRD: (prdId: string) => void;
  onCreateNew: () => void;
  onNotify: (title: string, body: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

const FILTER_PLATFORMS: Array<'ALL' | PlatformType> = ['ALL', 'Web', 'Mobile', 'Desktop', 'SaaS', 'API'];

export const PRDLibraryView: React.FC<PRDLibraryViewProps> = ({
  language,
  prds,
  googleUser,
  googleAccessToken,
  needsGoogleAuth,
  isGoogleLoggingIn,
  onGoogleLogin,
  onGoogleAuthExpired,
  onImportGoogleDocToLibrary,
  onAutofillFromGoogleDoc,
  onOpenPRD,
  onDuplicatePRD,
  onDeletePRD,
  onCreateNew,
  onNotify,
}) => {
  const copy = getCopy(language);
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState<'ALL' | PlatformType>('ALL');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [importPanelOpen, setImportPanelOpen] = useState(false);
  const [gDocUrl, setGDocUrl] = useState('');
  const [isLoadingGDoc, setIsLoadingGDoc] = useState(false);
  const [previewGDoc, setPreviewGDoc] = useState<GoogleDocReadResult | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prds.filter((doc) => {
      const matchesPlatform =
        platformFilter === 'ALL' || doc.input.platforms.includes(platformFilter);
      const matchesQuery =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.input.productCategory.toLowerCase().includes(q) ||
        doc.input.productDescription.toLowerCase().includes(q);
      return matchesPlatform && matchesQuery;
    });
  }, [prds, search, platformFilter]);

  const handleQuickExport = async (doc: PRDDocument, format: 'md' | 'pdf' | 'docx') => {
    try {
      if (format === 'md') exportToMarkdown(doc, language);
      else if (format === 'pdf') exportToPDF(doc, language);
      else await exportToDocx(doc, language);
      onNotify(
        language === 'id' ? 'Ekspor Berhasil' : 'Export Complete',
        `${doc.title} (.${format})`,
        'success'
      );
    } catch (err) {
      onNotify(
        language === 'id' ? 'Gagal Ekspor' : 'Export Failed',
        err instanceof Error ? err.message : 'Export error',
        'error'
      );
    }
  };

  const handleFetchGoogleDoc = async () => {
    if (!gDocUrl.trim()) return;
    if (!googleAccessToken) {
      onGoogleAuthExpired();
      return;
    }
    setIsLoadingGDoc(true);
    try {
      const result = await readGoogleDoc(gDocUrl, googleAccessToken);
      setPreviewGDoc(result);
      onNotify(
        language === 'id' ? 'Google Doc Dimuat' : 'Google Doc Loaded',
        result.title,
        'success'
      );
    } catch (err) {
      if (err instanceof GoogleDocsAuthError) {
        onGoogleAuthExpired();
      }
      onNotify(
        language === 'id' ? 'Gagal Membaca Google Doc' : 'Failed to Load Google Doc',
        err instanceof Error ? err.message : 'Google Docs API error',
        'error'
      );
    } finally {
      setIsLoadingGDoc(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {copy.library.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {copy.library.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setImportPanelOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <FileText className="w-4 h-4 text-blue-500" />
            {language === 'id' ? 'Impor Google Docs' : 'Import Google Docs'}
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {copy.nav.create}
          </button>
        </div>
      </div>

      {importPanelOpen && (
        <section className="rounded-xl border border-blue-500/30 bg-white dark:bg-[#0B1325] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {language === 'id' ? 'Impor Dokumen dari Google Docs' : 'Import Document from Google Docs'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {googleUser?.email && !needsGoogleAuth
                  ? `${language === 'id' ? 'Terhubung:' : 'Connected:'} ${googleUser.email}`
                  : language === 'id'
                  ? 'Masuk dengan Google untuk membaca catatan produk dari Google Docs Anda.'
                  : 'Sign in with Google to read product notes from your Google Docs.'}
              </p>
            </div>
            {(needsGoogleAuth || !googleAccessToken) && (
              <GoogleSignInButton onClick={onGoogleLogin} disabled={isGoogleLoggingIn} />
            )}
          </div>

          {!needsGoogleAuth && googleAccessToken && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={gDocUrl}
                  onChange={(e) => setGDocUrl(e.target.value)}
                  placeholder={
                    language === 'id'
                      ? 'Tempel URL Google Docs (https://docs.google.com/document/d/...) atau Document ID'
                      : 'Paste Google Docs URL or Document ID'
                  }
                  className="flex-1 px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  disabled={isLoadingGDoc || !gDocUrl.trim()}
                  onClick={handleFetchGoogleDoc}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap"
                >
                  {isLoadingGDoc ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
                  {language === 'id' ? 'Ambil Isi Dokumen' : 'Fetch Document'}
                </button>
              </div>

              {previewGDoc && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#060B18] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      {previewGDoc.title}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onAutofillFromGoogleDoc(previewGDoc)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 whitespace-nowrap"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {language === 'id' ? 'Isi Formulir Otomatis AI' : 'AI Auto-Fill PRD Form'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onImportGoogleDocToLibrary(previewGDoc)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {language === 'id' ? 'Simpan ke Pustaka PRD' : 'Save to PRD Library'}
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-4 whitespace-pre-wrap">
                    {previewGDoc.plainText}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Search & Platform Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={copy.library.searchPlaceholder}
            className="w-full pl-9 pr-4 py-2 rounded-lg text-sm bg-white dark:bg-[#0B1325] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1325] border border-slate-200 dark:border-slate-800">
          {FILTER_PLATFORMS.map((pf) => (
            <button
              key={pf}
              type="button"
              onClick={() => setPlatformFilter(pf)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                platformFilter === pf
                  ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {pf === 'ALL' ? copy.library.filterAll : pf}
            </button>
          ))}
        </div>
      </div>

      {/* PRD List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-12 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">{copy.library.empty}</p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-4 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700"
          >
            {copy.nav.create}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((doc) => (
            <article
              key={doc.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{doc.input.productCategory}</span>
                  <span className="tabular-nums">
                    {new Date(doc.updatedAt).toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US')}
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {doc.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {doc.input.productDescription}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{doc.input.platforms.join(', ')}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{doc.sections.length} {language === 'id' ? 'Bagian' : 'Sections'}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{doc.versions.length} {copy.library.versionsCount}</span>
                  {doc.googleDocUrl && (
                    <>
                      <span aria-hidden="true">·</span>
                      <a
                        href={doc.googleDocUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-600 dark:text-cyan-400 hover:underline"
                      >
                        Google Docs
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenPRD(doc.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 whitespace-nowrap"
                  >
                    <FileEdit className="w-3.5 h-3.5" />
                    {copy.dashboard.openEditor}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDuplicatePRD(doc.id)}
                    title={copy.library.duplicate}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(doc.id)}
                    title={copy.library.delete}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:border-rose-500/40 dark:hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {(['md', 'pdf', 'docx'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => handleQuickExport(doc, fmt)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-mono font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 uppercase"
                    >
                      <Download className="w-3 h-3" />
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={pendingDeleteId !== null}
        title={copy.library.confirmDeleteTitle}
        description={copy.library.confirmDeleteDesc}
        confirmLabel={copy.library.confirm}
        cancelLabel={copy.library.cancel}
        onConfirm={() => {
          if (pendingDeleteId) {
            onDeletePRD(pendingDeleteId);
          }
          setPendingDeleteId(null);
        }}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  );
};
