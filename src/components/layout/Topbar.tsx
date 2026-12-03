import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  Bell,
  Settings,
  Languages,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { formatDateTime } from '../../i18n/translations';

interface TopbarProps {
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu, onOpenSearch }) => {
  const {
    data,
    lang,
    t,
    activePage,
    setActivePage,
    toggleLanguage,
    markAllNotificationsRead,
    markNotificationRead,
  } = useWorkspace();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = data.notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const BreadcrumbSeparator = lang === 'ar' ? ChevronLeft : ChevronRight;
  const orgName = lang === 'ar' ? data.settings.orgNameAr : data.settings.orgNameEn;
  const userInitial = data.user.fullName.trim().slice(0, 1) || 'ن';

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
      {/* Left: Mobile Menu + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 shrink-0"
          aria-label={t.common.menu}
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            className="text-slate-500 hover:text-slate-900 truncate hidden sm:inline whitespace-nowrap"
          >
            {orgName}
          </button>
          <BreadcrumbSeparator className="w-4 h-4 text-slate-300 hidden sm:inline shrink-0" />
          <span className="font-semibold text-slate-900 truncate whitespace-nowrap">
            {t.nav[activePage]}
          </span>
        </nav>
      </div>

      {/* Right: Global Search + Language + Notifications + Settings + Profile */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Global Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2.5 h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100/80 text-slate-500 text-xs sm:text-sm whitespace-nowrap shrink-0"
          aria-label={t.common.globalSearchTitle}
        >
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="hidden md:inline max-w-[180px] truncate">
            {t.common.searchPlaceholder}
          </span>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono-num text-slate-400 bg-white border border-slate-200 rounded-md">
            ⌘K
          </kbd>
        </button>

        {/* Language Toggle */}
        <button
          type="button"
          onClick={toggleLanguage}
          className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
          title={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
        >
          <Languages className="w-3.5 h-3.5 text-slate-500" />
          <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative h-9 w-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center shrink-0"
            aria-label={t.common.notifications}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              className={`absolute top-11 ${
                lang === 'ar' ? 'left-0' : 'right-0'
              } w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-50`}
            >
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {t.common.notifications}
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 whitespace-nowrap"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    {t.common.markAllRead}
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {data.notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-slate-500">
                    {t.common.noNotifications}
                  </div>
                ) : (
                  data.notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        setActivePage(n.module);
                        setNotifOpen(false);
                      }}
                      className={`w-full text-start px-4 py-3 hover:bg-slate-50 transition-colors ${
                        !n.read ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium text-slate-900 leading-snug">
                          {lang === 'ar' ? n.titleAr : n.titleEn}
                        </span>
                        {!n.read && (
                          <span className="text-[11px] font-medium text-blue-600 shrink-0">
                            {lang === 'ar' ? 'جديد' : 'New'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {lang === 'ar' ? n.messageAr : n.messageEn}
                      </p>
                      <div className="text-[11px] text-slate-400 mt-1.5 tabular-nums">
                        {t.nav[n.module]} · {formatDateTime(n.timestamp, lang)}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Settings Icon */}
        <button
          type="button"
          onClick={() => setActivePage('settings')}
          className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 ${
            activePage === 'settings'
              ? 'border-blue-200 bg-blue-50 text-blue-700'
              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
          }`}
          aria-label={t.nav.settings}
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Profile Chip */}
        <button
          type="button"
          onClick={() => setActivePage('profile')}
          className="h-9 ps-1.5 pe-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center gap-2 shrink-0"
        >
          <span className="w-6 h-6 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center justify-center">
            {userInitial}
          </span>
          <span className="text-xs font-semibold text-slate-800 hidden sm:inline max-w-[110px] truncate">
            {data.user.fullName}
          </span>
        </button>
      </div>
    </header>
  );
};
