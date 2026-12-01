import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck, Menu, Moon, Plus, Sun, Trash2 } from 'lucide-react';
import { Language, NavSection, PushNotificationItem, ThemeMode } from '../types/prd';
import { getCopy } from '../constants/i18n';
import { BrowserPushPermission } from '../services/notificationService';

interface TopBarProps {
  activeNav: NavSection;
  activePrdTitle?: string;
  language: Language;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenMobileNav: () => void;
  onCreateNew: () => void;
  notifications: PushNotificationItem[];
  pushPermission: BrowserPushPermission;
  onRequestPushPermission: () => void;
  onMarkAllNotificationsRead: () => void;
  onClearNotifications: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeNav,
  activePrdTitle,
  language,
  theme,
  onToggleTheme,
  onOpenMobileNav,
  onCreateNew,
  notifications,
  pushPermission,
  onRequestPushPermission,
  onMarkAllNotificationsRead,
  onClearNotifications,
}) => {
  const copy = getCopy(language);
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const navLabel = copy.nav[activeNav];

  return (
    <header className="h-14 sticky top-0 z-30 glass-surface border-b border-slate-200 dark:border-slate-800/80 px-4 lg:px-6 flex items-center justify-between gap-4">
      {/* Zone 1: Mobile menu trigger + Contextual Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="font-display font-semibold text-slate-900 dark:text-white whitespace-nowrap shrink-0">
            {navLabel}
          </span>
          {activeNav === 'editor' && activePrdTitle && (
            <>
              <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">/</span>
              <span className="text-slate-600 dark:text-slate-300 truncate max-w-[160px] sm:max-w-[280px]">
                {activePrdTitle}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Zone 2 & 3: Functional Controls + Primary CTA */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Dark / Light Mode Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          title={copy.topbar.toggleTheme}
          aria-label={copy.topbar.toggleTheme}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-cyan-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
        </button>

        {/* Push Notification Center */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            title={copy.topbar.notifications}
            aria-label={copy.topbar.notifications}
            className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white dark:bg-[#0D162B] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                  {copy.topbar.notifications}
                </span>
                <div className="flex items-center gap-2">
                  {notifications.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={onMarkAllNotificationsRead}
                        className="text-xs text-blue-600 dark:text-cyan-400 hover:underline flex items-center gap-1 whitespace-nowrap"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        {copy.topbar.markAllRead}
                      </button>
                      <button
                        type="button"
                        onClick={onClearNotifications}
                        className="text-xs text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 p-1"
                        title={copy.topbar.clearAll}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Browser Push Permission Banner */}
              <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-600 dark:text-slate-300">
                  {pushPermission === 'granted' ? copy.topbar.pushActive : copy.topbar.pushInactive}
                </span>
                {pushPermission !== 'granted' && pushPermission !== 'unsupported' && (
                  <button
                    type="button"
                    onClick={onRequestPushPermission}
                    className="px-2.5 py-1 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 whitespace-nowrap shrink-0"
                  >
                    {copy.topbar.enablePush}
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                    {copy.topbar.noNotifications}
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`px-4 py-3 text-xs transition-colors ${
                        item.read ? 'opacity-75' : 'bg-blue-50/40 dark:bg-blue-950/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{item.title}</p>
                        <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                          {new Date(item.createdAt).toLocaleTimeString(language === 'id' ? 'id-ID' : 'en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{item.body}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-sm transition-all whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{copy.topbar.quickNew}</span>
          <span className="sm:hidden">PRD</span>
        </button>
      </div>
    </header>
  );
};
