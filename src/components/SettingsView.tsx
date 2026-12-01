import React, { useRef, useState } from 'react';
import {
  BellRing,
  Download,
  FileText,
  Globe,
  LogOut,
  Moon,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { AppSettings, PRDDocument } from '../types/prd';
import { getCopy } from '../constants/i18n';
import { GoogleAuthUser } from '../services/googleAuthService';
import { BrowserPushPermission } from '../services/notificationService';
import { ConfirmModal } from './ConfirmModal';
import { GoogleSignInButton } from './GoogleSignInButton';

interface SettingsViewProps {
  settings: AppSettings;
  prds: PRDDocument[];
  pushPermission: BrowserPushPermission;
  googleUser: GoogleAuthUser | null;
  googleAccessToken: string | null;
  needsGoogleAuth: boolean;
  isGoogleLoggingIn: boolean;
  onGoogleLogin: () => void;
  onGoogleLogout: () => void;
  onUpdateSettings: (next: AppSettings) => void;
  onRequestPushPermission: () => void;
  onTestPush: () => void;
  onImportPRDs: (imported: PRDDocument[]) => void;
  onClearAllData: () => void;
  onNotify: (title: string, body: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  prds,
  pushPermission,
  googleUser,
  googleAccessToken,
  needsGoogleAuth,
  isGoogleLoggingIn,
  onGoogleLogin,
  onGoogleLogout,
  onUpdateSettings,
  onRequestPushPermission,
  onTestPush,
  onImportPRDs,
  onClearAllData,
  onNotify,
}) => {
  const copy = getCopy(settings.language);
  const isId = settings.language === 'id';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleExportBackup = () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), prds }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `harrisdev-prd-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(isId ? 'Backup Diekspor' : 'Backup Exported', `${prds.length} PRD`, 'success');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed?.prds) ? parsed.prds : Array.isArray(parsed) ? parsed : [];
      if (list.length === 0) {
        throw new Error(isId ? 'File JSON tidak memuat data PRD.' : 'No PRD items found in JSON.');
      }
      onImportPRDs(list);
      onNotify(
        isId ? 'Backup Diimpor' : 'Backup Imported',
        `${list.length} PRD`,
        'success'
      );
    } catch (err) {
      onNotify(
        isId ? 'Gagal Impor Backup' : 'Import Failed',
        err instanceof Error ? err.message : 'Invalid JSON',
        'error'
      );
    } finally {
      e.target.value = '';
    }
  };

  const permissionLabel = {
    granted: isId ? 'Diizinkan (Aktif)' : 'Granted (Active)',
    denied: isId ? 'Diblokir oleh Browser' : 'Blocked by Browser',
    default: isId ? 'Belum Diminta' : 'Not Requested Yet',
    unsupported: isId ? 'Tidak Didukung Browser' : 'Unsupported in Browser',
  }[pushPermission];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {copy.settings.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {copy.settings.subtitle}
        </p>
      </div>

      {/* Theme & Language */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {copy.settings.appearanceTitle}
          </h2>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                settings.theme === 'dark'
                  ? 'border-blue-500 bg-blue-600/10 text-blue-700 dark:text-cyan-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Moon className="w-4 h-4" />
                {copy.settings.darkModeLabel}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                settings.theme === 'light'
                  ? 'border-blue-500 bg-blue-600/10 text-blue-700 dark:text-cyan-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Sun className="w-4 h-4" />
                {copy.settings.lightModeLabel}
              </span>
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {copy.settings.languageTitle}
          </h2>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onUpdateSettings({ ...settings, language: 'id' })}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                settings.language === 'id'
                  ? 'border-blue-500 bg-blue-600/10 text-blue-700 dark:text-cyan-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Globe className="w-4 h-4" />
                Bahasa Indonesia (Default)
              </span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ ...settings, language: 'en' })}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                settings.language === 'en'
                  ? 'border-blue-500 bg-blue-600/10 text-blue-700 dark:text-cyan-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Globe className="w-4 h-4" />
                English (International)
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Push Notification System */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {copy.settings.pushTitle}
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {copy.settings.pushEnableDesc}
            </p>
          </div>
          <BellRing className="w-5 h-5 text-cyan-500 shrink-0" />
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {copy.settings.pushEnableLabel}
            </span>
            <input
              type="checkbox"
              checked={settings.pushNotificationsEnabled}
              onChange={(e) =>
                onUpdateSettings({ ...settings, pushNotificationsEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-blue-600"
            />
          </label>

          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {copy.settings.toastEnableLabel}
            </span>
            <input
              type="checkbox"
              checked={settings.toastAlertsEnabled}
              onChange={(e) =>
                onUpdateSettings({ ...settings, toastAlertsEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-blue-600"
            />
          </label>

          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {copy.settings.autosaveLabel}
            </span>
            <input
              type="checkbox"
              checked={settings.autosaveEnabled}
              onChange={(e) =>
                onUpdateSettings({ ...settings, autosaveEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-blue-600"
            />
          </label>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs text-slate-600 dark:text-slate-400">
            <span>{copy.settings.pushPermissionStatus} </span>
            <strong className="text-slate-900 dark:text-white">{permissionLabel}</strong>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {pushPermission !== 'granted' && pushPermission !== 'unsupported' && (
              <button
                type="button"
                onClick={onRequestPushPermission}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 whitespace-nowrap"
              >
                {copy.settings.requestPermissionBtn}
              </button>
            )}
            <button
              type="button"
              onClick={onTestPush}
              className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {copy.settings.testPushBtn}
            </button>
          </div>
        </div>
      </section>

      {/* Google Docs Account Connection */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {isId ? 'Integrasi Google Docs' : 'Google Docs Integration'}
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {isId
                ? 'Hubungkan akun Google Anda untuk membuat, memperbarui, dan membaca PRD langsung di Google Docs. Token akses disimpan di memori sesi saja.'
                : 'Connect your Google account to create, update, and read PRDs directly in Google Docs. Access tokens remain in memory only.'}
            </p>
          </div>
          <FileText className="w-5 h-5 text-blue-500 shrink-0" />
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs text-slate-600 dark:text-slate-400">
            <span>{isId ? 'Status Koneksi:' : 'Connection Status:'} </span>
            <strong className="text-slate-900 dark:text-white">
              {!needsGoogleAuth && googleAccessToken
                ? `${isId ? 'Terhubung' : 'Connected'} (${googleUser?.email || googleUser?.displayName || 'Google'})`
                : isId
                ? 'Belum Terhubung'
                : 'Not Connected'}
            </strong>
          </div>
          {needsGoogleAuth || !googleAccessToken ? (
            <GoogleSignInButton
              onClick={onGoogleLogin}
              disabled={isGoogleLoggingIn}
              label={
                isGoogleLoggingIn
                  ? isId
                    ? 'Menghubungkan...'
                    : 'Signing in...'
                  : 'Sign in with Google'
              }
            />
          ) : (
            <button
              type="button"
              onClick={onGoogleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              {isId ? 'Putuskan Akun Google' : 'Disconnect Google Account'}
            </button>
          )}
        </div>
      </section>

      {/* Local Data Backup */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          {copy.settings.backupTitle}
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Download className="w-3.5 h-3.5" />
            {copy.settings.exportJson}
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Upload className="w-3.5 h-3.5" />
            {copy.settings.importJson}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/10"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {copy.settings.clearData}
          </button>
        </div>
      </section>

      {/* Built-in Documentation & Deployment Guide */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          {copy.settings.docsTitle}
        </h2>
        <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-2 leading-relaxed">
          <p>
            {isId
              ? 'Semua panggilan Google Gemini API dijalankan secara aman melalui server Express backend (/api/prd/* dan /api/ai/chat) menggunakan variabel lingkungan server GEMINI_API_KEY.'
              : 'All Google Gemini API calls run securely through the Express backend server (/api/prd/* and /api/ai/chat) using the server-side GEMINI_API_KEY environment variable.'}
          </p>
          <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto">
{`npm install
# Configure GEMINI_API_KEY in .env (server-side)
npm run dev       # Development server on port 3000
npm run build     # Production frontend bundle
npm start         # Production Express server`}
          </pre>
        </div>
      </section>

      <ConfirmModal
        open={confirmClearOpen}
        title={isId ? 'Hapus Semua Data Lokal?' : 'Clear All Local Data?'}
        description={
          isId
            ? 'Seluruh dokumen PRD, draf, riwayat generasi, dan notifikasi lokal akan dihapus permanen.'
            : 'All locally saved PRDs, drafts, history, and notifications will be permanently removed.'
        }
        confirmLabel={isId ? 'Ya, Hapus Semua' : 'Clear All'}
        cancelLabel={copy.library.cancel}
        onConfirm={() => {
          onClearAllData();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
