import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppSettings,
  GenerationHistoryItem,
  NavSection,
  PRDDocument,
  PRDInput,
  PRDTemplate,
  PushNotificationItem,
  ToastMessage,
} from './types/prd';
import { getCopy } from './constants/i18n';
import { EMPTY_PRD_INPUT, storageService } from './services/storageService';
import {
  BrowserPushPermission,
  getPushPermission,
  requestPushPermission,
  sendBrowserPushNotification,
} from './services/notificationService';
import {
  clearGoogleAccessToken,
  GoogleAuthUser,
  googleSignIn,
  googleSignOut,
  initGoogleAuth,
} from './services/googleAuthService';
import { GoogleDocReadResult } from './services/googleDocsService';
import { getSectionTitle, PRD_SECTION_DEFINITIONS } from './constants/prdSections';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ToastContainer } from './components/ToastContainer';
import { DashboardView } from './components/DashboardView';
import { CreatePRDForm } from './components/CreatePRDForm';
import { PRDLibraryView } from './components/PRDLibraryView';
import { PRDEditorView } from './components/PRDEditorView';
import { AIAssistantView } from './components/AIAssistantView';
import { TemplatesView } from './components/TemplatesView';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => storageService.loadSettings());
  const [prds, setPrds] = useState<PRDDocument[]>(() => storageService.loadPRDs());
  const [draftInput, setDraftInput] = useState<PRDInput>(() => storageService.loadDraftInput());
  const [history, setHistory] = useState<GenerationHistoryItem[]>(() => storageService.loadHistory());
  const [notifications, setNotifications] = useState<PushNotificationItem[]>(() =>
    storageService.loadNotifications()
  );
  const [activePrdId, setActivePrdId] = useState<string | null>(() =>
    storageService.loadActivePrdId()
  );
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [pendingAutofillIdea, setPendingAutofillIdea] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [pushPermission, setPushPermission] = useState<BrowserPushPermission>(() =>
    getPushPermission()
  );
  const [googleUser, setGoogleUser] = useState<GoogleAuthUser | null>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [needsGoogleAuth, setNeedsGoogleAuth] = useState<boolean>(true);
  const [isGoogleLoggingIn, setIsGoogleLoggingIn] = useState<boolean>(false);

  const copy = getCopy(settings.language);
  const autosaveTimerRef = useRef<number | null>(null);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = settings.language;
    storageService.saveSettings(settings);
  }, [settings]);

  // Persist draft input
  useEffect(() => {
    storageService.saveDraftInput(draftInput);
  }, [draftInput]);

  // Persist PRDs (debounced slightly if autosave enabled)
  useEffect(() => {
    if (!settings.autosaveEnabled) return;
    if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = window.setTimeout(() => {
      storageService.savePRDs(prds);
    }, 300);
    return () => {
      if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    };
  }, [prds, settings.autosaveEnabled]);

  useEffect(() => {
    storageService.saveHistory(history);
  }, [history]);

  useEffect(() => {
    storageService.saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    storageService.saveActivePrdId(activePrdId);
  }, [activePrdId]);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleAccessToken(token);
        setNeedsGoogleAuth(false);
      },
      () => {
        setGoogleAccessToken(null);
        setNeedsGoogleAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, body: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
      const now = new Date().toISOString();
      const notifItem: PushNotificationItem = {
        id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title,
        body,
        type,
        read: false,
        createdAt: now,
      };
      setNotifications((prev) => [notifItem, ...prev].slice(0, 40));

      if (settings.toastAlertsEnabled) {
        const toastId = notifItem.id;
        setToasts((prev) => [...prev.slice(-3), { id: toastId, title, body, type }]);
        window.setTimeout(() => dismissToast(toastId), 4500);
      }

      if (settings.pushNotificationsEnabled && getPushPermission() === 'granted') {
        sendBrowserPushNotification(title, body);
      }
    },
    [settings.toastAlertsEnabled, settings.pushNotificationsEnabled, dismissToast]
  );

  const handleRequestPushPermission = async () => {
    const result = await requestPushPermission();
    setPushPermission(result);
    if (result === 'granted') {
      notify(
        settings.language === 'id' ? 'Notifikasi Push Aktif' : 'Push Notifications Enabled',
        settings.language === 'id'
          ? 'Anda akan menerima notifikasi saat PRD selesai dibuat atau diekspor.'
          : 'You will now receive browser notifications when PRDs finish generating or exporting.',
        'success'
      );
    } else if (result === 'denied') {
      notify(
        settings.language === 'id' ? 'Izin Notifikasi Ditolak' : 'Notification Permission Denied',
        settings.language === 'id'
          ? 'Aktifkan izin notifikasi di pengaturan browser Anda jika ingin menerima push.'
          : 'Enable notification permissions in browser settings to receive native push alerts.',
        'warning'
      );
    }
  };

  const handleTestPush = () => {
    if (pushPermission !== 'granted') {
      handleRequestPushPermission();
      return;
    }
    notify(
      'HARRISDEV PRD GENERATOR',
      settings.language === 'id'
        ? 'Tes sistem notifikasi push berhasil dikirim ke perangkat Anda!'
        : 'Test push notification successfully delivered!',
      'success'
    );
  };

  const handleQuickCreate = (ideaText: string) => {
    if (ideaText) {
      setDraftInput({
        ...EMPTY_PRD_INPUT,
        productName: ideaText.slice(0, 60),
        productDescription: ideaText,
      });
    }
    setActiveNav('create');
  };

  const handleQuickAutofill = (ideaText: string) => {
    const seed =
      ideaText ||
      (settings.language === 'id'
        ? 'Aplikasi web HARRISDEV PRD Generator bertenaga AI dengan dark mode dan notifikasi push'
        : 'AI-powered HARRISDEV PRD Generator web application with dark mode and push notifications');
    setPendingAutofillIdea(seed);
    setActiveNav('create');
  };

  const handleUseTemplate = (tpl: PRDTemplate) => {
    setDraftInput({ ...tpl.input });
    setActiveNav('create');
    notify(
      settings.language === 'id' ? 'Templat Siap Digunakan' : 'Template Loaded',
      tpl.name,
      'info'
    );
  };

  const handleCreatedPRD = (newDoc: PRDDocument) => {
    const nextPrds = [newDoc, ...prds];
    setPrds(nextPrds);
    storageService.savePRDs(nextPrds);
    setActivePrdId(newDoc.id);
    setHistory((prev) => [
      {
        id: `hist_${Date.now()}`,
        prdId: newDoc.id,
        productName: newDoc.title,
        category: newDoc.input.productCategory,
        action: settings.language === 'id' ? 'Generate PRD Lengkap (25 Bagian)' : 'Generate Complete PRD (25 Sections)',
        language: newDoc.language,
        status: 'completed',
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setActiveNav('editor');
    notify(
      settings.language === 'id' ? 'PRD Lengkap Selesai Dibuat' : 'Complete PRD Generated',
      `${newDoc.title} — 25 ${settings.language === 'id' ? 'Bagian siap diedit' : 'Sections ready'}`,
      'success'
    );
  };

  const handleUpdateDocument = (updated: PRDDocument) => {
    setPrds((prev) => {
      const next = prev.map((d) => (d.id === updated.id ? updated : d));
      if (!settings.autosaveEnabled) {
        storageService.savePRDs(next);
      }
      return next;
    });
  };

  const handleOpenPRD = (prdId: string) => {
    setActivePrdId(prdId);
    setActiveNav('editor');
  };

  const handleDuplicatePRD = (prdId: string) => {
    const source = prds.find((p) => p.id === prdId);
    if (!source) return;
    const now = new Date().toISOString();
    const cloned: PRDDocument = {
      ...source,
      id: `prd_${Date.now()}`,
      title: `${source.title} (${settings.language === 'id' ? 'Salinan' : 'Copy'})`,
      createdAt: now,
      updatedAt: now,
    };
    const next = [cloned, ...prds];
    setPrds(next);
    storageService.savePRDs(next);
    notify(
      settings.language === 'id' ? 'PRD Diduplikasi' : 'PRD Duplicated',
      cloned.title,
      'info'
    );
  };

  const handleDeletePRD = (prdId: string) => {
    const next = prds.filter((p) => p.id !== prdId);
    setPrds(next);
    storageService.savePRDs(next);
    if (activePrdId === prdId) {
      setActivePrdId(next[0]?.id || null);
    }
    notify(
      settings.language === 'id' ? 'PRD Dihapus' : 'PRD Deleted',
      settings.language === 'id' ? 'Dokumen dihapus dari penyimpanan lokal.' : 'Document removed from local storage.',
      'info'
    );
  };

  const handleImportPRDs = (imported: PRDDocument[]) => {
    const existingIds = new Set(prds.map((p) => p.id));
    const merged = [
      ...imported.filter((item) => item && item.id && !existingIds.has(item.id)),
      ...prds,
    ];
    setPrds(merged);
    storageService.savePRDs(merged);
  };

  const handleClearAllData = () => {
    storageService.clearAllData();
    setPrds([]);
    setDraftInput({ ...EMPTY_PRD_INPUT });
    setHistory([]);
    setNotifications([]);
    setActivePrdId(null);
    notify(
      settings.language === 'id' ? 'Data Lokal Dibersihkan' : 'Local Data Cleared',
      settings.language === 'id' ? 'Semua draf dan pustaka lokal telah direset.' : 'All local drafts and library data reset.',
      'info'
    );
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoggingIn(true);
    try {
      const res = await googleSignIn();
      setGoogleUser(res.user);
      setGoogleAccessToken(res.accessToken);
      setNeedsGoogleAuth(false);
      notify(
        settings.language === 'id' ? 'Google Docs Terhubung' : 'Google Docs Connected',
        res.user.email || res.user.displayName || 'Google Account',
        'success'
      );
    } catch (err) {
      notify(
        settings.language === 'id' ? 'Login Google Gagal' : 'Google Sign-In Failed',
        err instanceof Error ? err.message : 'Authentication cancelled or failed',
        'error'
      );
    } finally {
      setIsGoogleLoggingIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      await googleSignOut();
      setGoogleUser(null);
      setGoogleAccessToken(null);
      setNeedsGoogleAuth(true);
      notify(
        settings.language === 'id' ? 'Akun Google Terputus' : 'Google Account Disconnected',
        settings.language === 'id'
          ? 'Sesi akses Google Docs telah dihapus dari memori.'
          : 'Google Docs access token cleared from memory.',
        'info'
      );
    } catch (err) {
      notify(
        settings.language === 'id' ? 'Gagal Keluar' : 'Sign-Out Failed',
        err instanceof Error ? err.message : 'Error',
        'error'
      );
    }
  };

  const handleGoogleAuthExpired = () => {
    clearGoogleAccessToken();
    setGoogleAccessToken(null);
    setNeedsGoogleAuth(true);
  };

  const handleImportGoogleDocToLibrary = (docResult: GoogleDocReadResult) => {
    const now = new Date().toISOString();
    const sections = PRD_SECTION_DEFINITIONS.map((def) => ({
      number: def.number,
      key: def.key,
      title: getSectionTitle(def, settings.language),
      content:
        def.number === 1
          ? docResult.markdownContent || docResult.plainText
          : def.number === 2
          ? `${settings.language === 'id' ? 'Sumber Google Docs' : 'Google Docs Source'}: ${docResult.url}`
          : '',
      updatedAt: now,
    }));

    const newPrd: PRDDocument = {
      id: `prd_gdoc_${Date.now()}`,
      title: docResult.title,
      language: settings.language,
      input: {
        ...EMPTY_PRD_INPUT,
        productName: docResult.title,
        productDescription: docResult.plainText.slice(0, 1200),
      },
      sections,
      missingInformation: [],
      assumptions: [
        settings.language === 'id'
          ? `Diimpor dari Google Docs (${docResult.documentId}). Gunakan tombol Regenerasi Bagian atau AI Tools di Editor untuk melengkapi bagian 2–25.`
          : `Imported from Google Docs (${docResult.documentId}). Use Regenerate Section or AI Tools in the Editor to flesh out sections 2–25.`,
      ],
      versions: [
        {
          id: `ver_${Date.now()}`,
          label: settings.language === 'id' ? 'Impor Awal Google Docs' : 'Initial Google Docs Import',
          createdAt: now,
          sections,
        },
      ],
      googleDocId: docResult.documentId,
      googleDocUrl: docResult.url,
      createdAt: now,
      updatedAt: now,
    };

    const nextPrds = [newPrd, ...prds];
    setPrds(nextPrds);
    storageService.savePRDs(nextPrds);
    setActivePrdId(newPrd.id);
    setActiveNav('editor');
    notify(
      settings.language === 'id' ? 'Google Doc Diimpor ke Pustaka' : 'Google Doc Imported to Library',
      docResult.title,
      'success'
    );
  };

  const handleAutofillFromGoogleDoc = (docResult: GoogleDocReadResult) => {
    const snippet = `${docResult.title}\n\n${docResult.plainText.slice(0, 2200)}`;
    setPendingAutofillIdea(snippet);
    setActiveNav('create');
  };

  const activePrd = prds.find((p) => p.id === activePrdId) || null;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#060B18] text-slate-900 dark:text-slate-100 transition-colors">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        hasActivePrd={activePrd !== null}
        prdCount={prds.length}
        language={settings.language}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeNav={activeNav}
          activePrdTitle={activePrd?.title}
          language={settings.language}
          theme={settings.theme}
          onToggleTheme={() =>
            setSettings((prev) => ({
              ...prev,
              theme: prev.theme === 'dark' ? 'light' : 'dark',
            }))
          }
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onCreateNew={() => setActiveNav('create')}
          notifications={notifications}
          pushPermission={pushPermission}
          onRequestPushPermission={handleRequestPushPermission}
          onMarkAllNotificationsRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
          onClearNotifications={() => setNotifications([])}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {activeNav === 'dashboard' && (
            <DashboardView
              language={settings.language}
              prds={prds}
              history={history}
              onNavigate={setActiveNav}
              onQuickCreate={handleQuickCreate}
              onQuickAutofill={handleQuickAutofill}
              onOpenPRD={handleOpenPRD}
              onUseTemplate={handleUseTemplate}
            />
          )}

          {activeNav === 'create' && (
            <CreatePRDForm
              language={settings.language}
              input={draftInput}
              onChangeInput={setDraftInput}
              onCreatedPRD={handleCreatedPRD}
              onNotify={notify}
              pendingAutofillIdea={pendingAutofillIdea}
              onConsumeAutofillIdea={() => setPendingAutofillIdea(null)}
            />
          )}

          {activeNav === 'library' && (
            <PRDLibraryView
              language={settings.language}
              prds={prds}
              googleUser={googleUser}
              googleAccessToken={googleAccessToken}
              needsGoogleAuth={needsGoogleAuth}
              isGoogleLoggingIn={isGoogleLoggingIn}
              onGoogleLogin={handleGoogleLogin}
              onGoogleAuthExpired={handleGoogleAuthExpired}
              onImportGoogleDocToLibrary={handleImportGoogleDocToLibrary}
              onAutofillFromGoogleDoc={handleAutofillFromGoogleDoc}
              onOpenPRD={handleOpenPRD}
              onDuplicatePRD={handleDuplicatePRD}
              onDeletePRD={handleDeletePRD}
              onCreateNew={() => setActiveNav('create')}
              onNotify={notify}
            />
          )}

          {activeNav === 'editor' && (
            <PRDEditorView
              language={settings.language}
              doc={activePrd}
              autosaveEnabled={settings.autosaveEnabled}
              googleUser={googleUser}
              googleAccessToken={googleAccessToken}
              needsGoogleAuth={needsGoogleAuth}
              isGoogleLoggingIn={isGoogleLoggingIn}
              onGoogleLogin={handleGoogleLogin}
              onGoogleLogout={handleGoogleLogout}
              onGoogleAuthExpired={handleGoogleAuthExpired}
              onUpdateDocument={handleUpdateDocument}
              onGoToLibrary={() => setActiveNav('library')}
              onNotify={notify}
            />
          )}

          {activeNav === 'assistant' && (
            <AIAssistantView
              language={settings.language}
              prds={prds}
              onNotify={notify}
            />
          )}

          {activeNav === 'templates' && (
            <TemplatesView
              language={settings.language}
              onUseTemplate={handleUseTemplate}
            />
          )}

          {activeNav === 'settings' && (
            <SettingsView
              settings={settings}
              prds={prds}
              pushPermission={pushPermission}
              googleUser={googleUser}
              googleAccessToken={googleAccessToken}
              needsGoogleAuth={needsGoogleAuth}
              isGoogleLoggingIn={isGoogleLoggingIn}
              onGoogleLogin={handleGoogleLogin}
              onGoogleLogout={handleGoogleLogout}
              onUpdateSettings={setSettings}
              onRequestPushPermission={handleRequestPushPermission}
              onTestPush={handleTestPush}
              onImportPRDs={handleImportPRDs}
              onClearAllData={handleClearAllData}
              onNotify={notify}
            />
          )}
        </main>

        <footer className="border-t border-slate-200 dark:border-slate-800/80 px-6 py-4 text-center text-xs font-medium tracking-wider text-slate-500 dark:text-slate-400">
          {copy.footer}
        </footer>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
