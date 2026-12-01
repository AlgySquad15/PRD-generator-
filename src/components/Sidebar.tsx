import React from 'react';
import {
  Bot,
  FileEdit,
  FilePlus2,
  FolderKanban,
  LayoutDashboard,
  LayoutTemplate,
  Settings,
  X,
} from 'lucide-react';
import { Language, NavSection } from '../types/prd';
import { getCopy } from '../constants/i18n';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  hasActivePrd: boolean;
  prdCount: number;
  language: Language;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  onSelectNav,
  hasActivePrd,
  prdCount,
  language,
  mobileOpen,
  onCloseMobile,
}) => {
  const copy = getCopy(language);

  const navItems: Array<{
    id: NavSection;
    label: string;
    icon: React.ReactNode;
    meta?: string;
    disabled?: boolean;
  }> = [
    { id: 'dashboard', label: copy.nav.dashboard, icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
    { id: 'create', label: copy.nav.create, icon: <FilePlus2 className="w-4 h-4 shrink-0" /> },
    {
      id: 'library',
      label: copy.nav.library,
      icon: <FolderKanban className="w-4 h-4 shrink-0" />,
      meta: String(prdCount),
    },
    ...(hasActivePrd
      ? [{ id: 'editor' as NavSection, label: copy.nav.editor, icon: <FileEdit className="w-4 h-4 shrink-0" /> }]
      : []),
    { id: 'assistant', label: copy.nav.assistant, icon: <Bot className="w-4 h-4 shrink-0" /> },
    { id: 'templates', label: copy.nav.templates, icon: <LayoutTemplate className="w-4 h-4 shrink-0" />, meta: '12' },
    { id: 'settings', label: copy.nav.settings, icon: <Settings className="w-4 h-4 shrink-0" /> },
  ];

  const handleSelect = (id: NavSection) => {
    onSelectNav(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#091022] border-r border-slate-200 dark:border-slate-800/80">
      <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 shrink-0">
        <BrandLogo />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {navItems.map((item) => {
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-blue-600/10 text-blue-700 dark:bg-blue-500/15 dark:text-cyan-300'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className={isActive ? 'text-blue-600 dark:text-cyan-400' : ''}>{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.meta !== undefined && (
                <span className="text-xs tabular-nums text-slate-400 dark:text-slate-500 font-mono">
                  {item.meta}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800/80">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wide">
          PRD GENERATOR
        </p>
        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
          {copy.footer}
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
