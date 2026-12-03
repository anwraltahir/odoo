import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, ArrowUpRight, X } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { PageId } from '../../types';
import { SERVICE_ITEMS } from './Sidebar';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

interface SearchResult {
  id: string;
  page: PageId;
  title: string;
  subtitle: string;
  categoryLabel: string;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ open, onClose }) => {
  const { data, t, setActivePage } = useWorkspace();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const list: SearchResult[] = [];

    // 1. All 9 core services + dashboard/settings/profile
    const navPages: PageId[] = [
      'dashboard',
      ...SERVICE_ITEMS.map((s) => s.id),
      'settings',
      'profile',
    ];
    for (const p of navPages) {
      const label = t.nav[p];
      const desc =
        p in t.serviceDesc ? t.serviceDesc[p as keyof typeof t.serviceDesc] : '';
      if (!q || label.toLowerCase().includes(q) || desc.toLowerCase().includes(q) || p.includes(q)) {
        list.push({
          id: `nav_${p}`,
          page: p,
          title: label,
          subtitle: desc || t.common.viewService,
          categoryLabel: t.businessServices,
        });
      }
    }

    if (q) {
      // Accounting
      for (const a of data.accounting) {
        if (
          a.title.toLowerCase().includes(q) ||
          a.party.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q)
        ) {
          list.push({
            id: a.id,
            page: 'accounting',
            title: a.title,
            subtitle: `${a.party} · ${a.category}`,
            categoryLabel: t.nav.accounting,
          });
        }
      }
      // Documents
      for (const d of data.documents) {
        if (
          d.title.toLowerCase().includes(q) ||
          d.folder.toLowerCase().includes(q) ||
          d.content.toLowerCase().includes(q)
        ) {
          list.push({
            id: d.id,
            page: 'documents',
            title: d.title,
            subtitle: d.folder,
            categoryLabel: t.nav.documents,
          });
        }
      }
      // Approvals
      for (const ap of data.approvals) {
        if (
          ap.title.toLowerCase().includes(q) ||
          ap.category.toLowerCase().includes(q) ||
          ap.approver.toLowerCase().includes(q)
        ) {
          list.push({
            id: ap.id,
            page: 'approvals',
            title: ap.title,
            subtitle: `${ap.category} · ${ap.approver}`,
            categoryLabel: t.nav.approvals,
          });
        }
      }
      // Sign
      for (const s of data.signatures) {
        if (
          s.documentTitle.toLowerCase().includes(q) ||
          s.signerName.toLowerCase().includes(q) ||
          s.verificationCode.toLowerCase().includes(q)
        ) {
          list.push({
            id: s.id,
            page: 'sign',
            title: s.documentTitle,
            subtitle: `${s.signerName} · ${s.verificationCode}`,
            categoryLabel: t.nav.sign,
          });
        }
      }
      // Contacts
      for (const c of data.contacts) {
        if (
          c.name.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q)
        ) {
          list.push({
            id: c.id,
            page: 'contacts',
            title: c.name,
            subtitle: `${c.company} · ${c.email}`,
            categoryLabel: t.nav.contacts,
          });
        }
      }
      // CRM
      for (const dl of data.deals) {
        if (
          dl.title.toLowerCase().includes(q) ||
          dl.client.toLowerCase().includes(q)
        ) {
          list.push({
            id: dl.id,
            page: 'crm',
            title: dl.title,
            subtitle: `${dl.client} · ${t.crm.stages[dl.stage]}`,
            categoryLabel: t.nav.crm,
          });
        }
      }
      // Projects & tasks
      for (const p of data.projects) {
        if (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tasks.some((tk) => tk.title.toLowerCase().includes(q))
        ) {
          list.push({
            id: p.id,
            page: 'projects',
            title: p.name,
            subtitle: p.description,
            categoryLabel: t.nav.projects,
          });
        }
      }
      // Spreadsheets
      for (const sh of data.spreadsheets) {
        if (
          sh.name.toLowerCase().includes(q) ||
          Object.values(sh.cells).some((v) => v.toLowerCase().includes(q))
        ) {
          list.push({
            id: sh.id,
            page: 'spreadsheet',
            title: sh.name,
            subtitle: `${sh.rowCount} × ${sh.colCount}`,
            categoryLabel: t.nav.spreadsheet,
          });
        }
      }
      // Knowledge
      for (const k of data.knowledge) {
        if (
          k.title.toLowerCase().includes(q) ||
          k.category.toLowerCase().includes(q) ||
          k.summary.toLowerCase().includes(q)
        ) {
          list.push({
            id: k.id,
            page: 'knowledge',
            title: k.title,
            subtitle: k.category,
            categoryLabel: t.nav.knowledge,
          });
        }
      }
    }

    return list.slice(0, 18);
  }, [query, data, t]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 backdrop-blur-[2px] pt-[12vh] px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.common.globalSearchTitle}
    >
      <div
        className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.common.globalSearchHint}
            className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label={t.common.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
          {results.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500">
              {t.common.noResults}
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActivePage(item.page);
                  onClose();
                }}
                className="w-full px-4 py-3 flex items-center justify-between gap-4 hover:bg-slate-50 text-start"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">{item.title}</div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">
                    {item.categoryLabel} · {item.subtitle}
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
