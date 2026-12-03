import React from 'react';
import {
  LayoutDashboard,
  Wallet,
  FileText,
  CheckSquare,
  PenTool,
  Users,
  Briefcase,
  FolderKanban,
  Table2,
  BookOpen,
  Settings,
  X,
  Hexagon,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { PageId } from '../../types';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const SERVICE_ITEMS: {
  id:
    | 'accounting'
    | 'documents'
    | 'approvals'
    | 'sign'
    | 'contacts'
    | 'crm'
    | 'projects'
    | 'spreadsheet'
    | 'knowledge';
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'accounting', icon: Wallet },
  { id: 'documents', icon: FileText },
  { id: 'approvals', icon: CheckSquare },
  { id: 'sign', icon: PenTool },
  { id: 'contacts', icon: Users },
  { id: 'crm', icon: Briefcase },
  { id: 'projects', icon: FolderKanban },
  { id: 'spreadsheet', icon: Table2 },
  { id: 'knowledge', icon: BookOpen },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { data, lang, t, activePage, setActivePage, serviceCounts } = useWorkspace();

  const handleSelect = (page: PageId) => {
    setActivePage(page);
    onCloseMobile();
  };

  const orgDisplayName = lang === 'ar' ? data.settings.orgNameAr : data.settings.orgNameEn;

  const userInitial = data.user.fullName.trim().slice(0, 1) || 'ن';

  const navContent = (
    <div className="flex flex-col h-full bg-white border-e border-slate-200 w-64 select-none">
      {/* Brand header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 min-w-0 text-start"
        >
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <Hexagon className="w-5 h-5" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 truncate">{orgDisplayName}</div>
            <div className="text-xs text-slate-500 truncate">
              {lang === 'ar' ? 'Nawa Business' : 'نواة للأعمال'}
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation scroll area */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Overview */}
        <div>
          <div className="px-3 mb-2 text-xs font-medium text-slate-400">{t.overview}</div>
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap ${
              activePage === 'dashboard'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" strokeWidth={1.85} />
            <span className="truncate">{t.nav.dashboard}</span>
          </button>
        </div>

        {/* Business Services */}
        <div>
          <div className="px-3 mb-2 text-xs font-medium text-slate-400">
            {t.businessServices}
          </div>
          <div className="space-y-0.5">
            {SERVICE_ITEMS.map(({ id, icon: Icon }) => {
              const isActive = activePage === id;
              const count = serviceCounts[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelect(id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-blue-600' : 'text-slate-400'
                      }`}
                      strokeWidth={1.85}
                    />
                    <span className="truncate">{t.nav[id]}</span>
                  </span>
                  {count > 0 && (
                    <span
                      className={`text-xs tabular-nums shrink-0 ${
                        isActive ? 'text-blue-600 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Footer: Settings + User Profile */}
      <div className="p-3 border-t border-slate-100 space-y-1 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('settings')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
            activePage === 'settings'
              ? 'bg-blue-50 text-blue-700'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <Settings
            className={`w-4 h-4 shrink-0 ${
              activePage === 'settings' ? 'text-blue-600' : 'text-slate-400'
            }`}
            strokeWidth={1.85}
          />
          <span className="truncate">{t.nav.settings}</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('profile')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-start ${
            activePage === 'profile'
              ? 'bg-slate-100'
              : 'hover:bg-slate-50'
          }`}
        >
          <div className="w-8 h-8 rounded-xl bg-slate-900 text-white text-xs font-semibold flex items-center justify-center shrink-0">
            {userInitial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-slate-900 truncate">
              {data.user.fullName}
            </div>
            <div className="text-xs text-slate-500 truncate">
              {t.roles[data.user.role]} · {data.user.email}
            </div>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">{navContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex bg-slate-900/40 backdrop-blur-[2px]"
          onClick={onCloseMobile}
        >
          <div className="h-full" onClick={(e) => e.stopPropagation()}>
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
