import React, { useState, useEffect } from 'react';
import {
  Download,
  Database,
  Trash2,
  UserPlus,
  Server,
  Shield,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { CurrencyCode, Language, UserRole } from '../types';
import { downloadJson } from '../utils/formulaEngine';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const CURRENCIES: CurrencyCode[] = ['SAR', 'QAR', 'AED', 'USD', 'EUR'];
const ROLES: UserRole[] = ['Admin', 'Manager', 'Member', 'Viewer'];

export const SettingsPage: React.FC = () => {
  const {
    data,
    t,
    updateSettings,
    addMember,
    updateMemberRole,
    removeMember,
    loadSandboxData,
    clearAllData,
    addToast,
  } = useWorkspace();

  const [orgNameAr, setOrgNameAr] = useState(data.settings.orgNameAr);
  const [orgNameEn, setOrgNameEn] = useState(data.settings.orgNameEn);
  const [currency, setCurrency] = useState<CurrencyCode>(data.settings.currency);
  const [language, setLanguage] = useState<Language>(data.settings.language);

  // RBAC member form
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState<UserRole>('Member');

  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);

  useEffect(() => {
    setOrgNameAr(data.settings.orgNameAr);
    setOrgNameEn(data.settings.orgNameEn);
    setCurrency(data.settings.currency);
    setLanguage(data.settings.language);
  }, [data.settings]);

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      orgNameAr: orgNameAr.trim() || 'نواة للأعمال',
      orgNameEn: orgNameEn.trim() || 'Nawa Business Suite',
      currency,
      language,
    });
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim() || !memberEmail.trim()) return;
    addMember(memberName.trim(), memberEmail.trim(), memberRole);
    setMemberName('');
    setMemberEmail('');
    setMemberRole('Member');
  };

  const handleExportJson = () => {
    downloadJson(
      `nawa-workspace-backup-${new Date().toISOString().split('T')[0]}.json`,
      data
    );
    addToast(t.toasts.exportedJson, 'success');
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t.nav.settings}</h1>
        <p className="text-sm text-slate-500 mt-1">{t.settings.subtitle}</p>
      </div>

      {/* 1. General Workspace Settings */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-base font-semibold text-slate-900">{t.settings.generalTitle}</h2>
        <form onSubmit={handleSaveGeneral} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.settings.orgNameAr}
              </label>
              <input
                type="text"
                value={orgNameAr}
                onChange={(e) => setOrgNameAr(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.settings.orgNameEn}
              </label>
              <input
                type="text"
                dir="ltr"
                value={orgNameEn}
                onChange={(e) => setOrgNameEn(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-start focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.settings.defaultCurrency}
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm bg-white font-mono-num focus:border-blue-600 focus:outline-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.settings.defaultLanguage}
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:border-blue-600 focus:outline-none"
              >
                <option value="ar">العربية (RTL)</option>
                <option value="en">English (LTR)</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium"
            >
              {t.settings.saveSettings}
            </button>
          </div>
        </form>
      </section>

      {/* 2. Users & Permissions (RBAC) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-blue-600" />
          <h2 className="text-base font-semibold text-slate-900">{t.settings.rbacTitle}</h2>
        </div>

        <form
          onSubmit={handleAddMember}
          className="grid grid-cols-1 sm:grid-cols-12 gap-3 pb-5 border-b border-slate-100"
        >
          <input
            type="text"
            required
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            placeholder={t.settings.memberName}
            className="sm:col-span-4 h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
          />
          <input
            type="email"
            required
            dir="ltr"
            value={memberEmail}
            onChange={(e) => setMemberEmail(e.target.value)}
            placeholder={t.settings.memberEmail}
            className="sm:col-span-4 h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-start focus:border-blue-600 focus:outline-none"
          />
          <select
            value={memberRole}
            onChange={(e) => setMemberRole(e.target.value as UserRole)}
            className="sm:col-span-2 h-10 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:border-blue-600 focus:outline-none"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {t.roles[r]}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="sm:col-span-2 h-10 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t.settings.addMember}</span>
          </button>
        </form>

        <div className="divide-y divide-slate-100">
          {data.members.map((m) => (
            <div
              key={m.id}
              className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900">{m.name}</div>
                <div className="text-xs text-slate-500" dir="ltr">
                  {m.email}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  aria-label={t.settings.memberRole}
                  value={m.role}
                  onChange={(e) => updateMemberRole(m.id, e.target.value as UserRole)}
                  className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:border-blue-600 focus:outline-none"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {t.roles[r]}
                    </option>
                  ))}
                </select>
                {m.id !== 'member_admin_default' && (
                  <button
                    type="button"
                    onClick={() => removeMember(m.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                    aria-label={t.common.delete}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Data & Backup Management */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{t.settings.dataTitle}</h2>
          <p className="text-sm text-slate-500 mt-1">{t.settings.dataDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleExportJson}
            className="h-10 px-4 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{t.common.exportJson}</span>
          </button>

          <button
            type="button"
            onClick={loadSandboxData}
            className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Database className="w-4 h-4" />
            <span>{t.common.loadSandbox}</span>
          </button>

          <button
            type="button"
            onClick={() => setClearConfirmOpen(true)}
            className="h-10 px-4 rounded-xl bg-white border border-red-200 hover:bg-red-50 text-red-700 text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.common.clearAllData}</span>
          </button>
        </div>
      </section>

      {/* 4. Backend Integration Readiness Blueprint */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-2.5">
          <Server className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {t.settings.blueprintTitle}
            </h2>
            <p className="text-sm text-slate-500 mt-1">{t.settings.blueprintDesc}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {t.settings.blueprintItems.map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5"
            >
              <div className="text-sm font-semibold text-slate-900">{item.title}</div>
              <div className="text-xs font-mono-num text-blue-700" dir="ltr">
                {item.endpoint}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={clearConfirmOpen}
        onClose={() => setClearConfirmOpen(false)}
        onConfirm={clearAllData}
        title={t.common.clearAllConfirmTitle}
        message={t.common.clearAllConfirmMessage}
        confirmLabel={t.common.clearAllData}
      />
    </div>
  );
};
