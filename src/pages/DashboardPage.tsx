import React, { useState } from 'react';
import {
  Plus,
  Database,
  Trash2,
  ArrowUpLeft,
  ArrowUpRight,
  Check,
  X,
  Clock,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { SERVICE_ITEMS } from '../components/layout/Sidebar';
import { formatCurrency, formatDateTime } from '../i18n/translations';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const QUICK_ACCESS_IDS: ('accounting' | 'approvals' | 'crm' | 'projects')[] = [
  'accounting',
  'approvals',
  'crm',
  'projects',
];

export const DashboardPage: React.FC = () => {
  const {
    data,
    lang,
    t,
    setActivePage,
    serviceCounts,
    totalRecordsCount,
    loadSandboxData,
    clearAllData,
    decideApproval,
    toggleProjectTask,
  } = useWorkspace();

  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);

  const pendingApprovals = data.approvals.filter((a) => a.status === 'pending');
  const openTasks = data.projects.flatMap((project) =>
    project.tasks
      .filter((task) => !task.completed)
      .map((task) => ({ project, task }))
  );

  const ArrowIcon = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {t.dashboard.welcome} {data.user.fullName}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{t.dashboard.welcomeSub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActivePage('accounting')}
            className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t.dashboard.newInvoice}</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePage('approvals')}
            className="h-10 px-4 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium whitespace-nowrap shrink-0"
          >
            {t.dashboard.newApproval}
          </button>
          <button
            type="button"
            onClick={() => setActivePage('projects')}
            className="h-10 px-4 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium whitespace-nowrap shrink-0"
          >
            {t.dashboard.newProject}
          </button>
        </div>
      </div>

      {/* Clean Workspace Banner (shown when workspace is empty) OR subtle sandbox reset controls */}
      {totalRecordsCount === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="max-w-2xl">
            <h2 className="text-base font-semibold text-slate-900">
              {t.dashboard.cleanBannerTitle}
            </h2>
            <p className="text-sm text-slate-500 mt-1 leading-relaxed">
              {t.dashboard.cleanBannerDesc}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={loadSandboxData}
              className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Database className="w-4 h-4" />
              <span>{t.common.loadSandbox}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={loadSandboxData}
            className="h-9 px-3.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Database className="w-3.5 h-3.5 text-blue-600" />
            <span>{t.common.loadSandbox}</span>
          </button>
          <button
            type="button"
            onClick={() => setClearConfirmOpen(true)}
            className="h-9 px-3.5 rounded-xl bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-slate-600 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.common.clearAllData}</span>
          </button>
        </div>
      )}

      {/* Quick Access Strip (4 Pinned Service Cards) */}
      <section aria-labelledby="quick-access-heading">
        <div className="flex items-center justify-between mb-3">
          <h2 id="quick-access-heading" className="text-sm font-semibold text-slate-700">
            {t.dashboard.quickAccess}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {QUICK_ACCESS_IDS.map((serviceId) => {
            const item = SERVICE_ITEMS.find((s) => s.id === serviceId)!;
            const Icon = item.icon;
            const count = serviceCounts[serviceId];
            return (
              <button
                key={serviceId}
                type="button"
                onClick={() => setActivePage(serviceId)}
                className="group bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-5 text-start flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-100 group-hover:bg-blue-50 group-hover:border-blue-100 text-slate-700 group-hover:text-blue-600 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {t.nav[serviceId]}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {count} {t.common.records}
                    </div>
                  </div>
                </div>
                <ArrowIcon className="w-4 h-4 text-slate-300 group-hover:text-blue-600 shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Tasks & Pending Approvals + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Tasks & Pending Approvals Widget */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-slate-900">
              {t.dashboard.tasksAndApprovals}
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {pendingApprovals.length + openTasks.length} {t.common.records}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {/* Pending Approvals subsection */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-slate-500">
                  {t.dashboard.pendingApprovals} ({pendingApprovals.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setActivePage('approvals')}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  {t.common.open}
                </button>
              </div>

              {pendingApprovals.length === 0 ? (
                <p className="text-sm text-slate-400 py-2">{t.dashboard.noPendingApprovals}</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {pendingApprovals.slice(0, 4).map((req) => (
                    <div
                      key={req.id}
                      className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 truncate">
                          {req.title}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {req.category} · {req.requester}
                          {req.amount !== undefined && req.amount > 0
                            ? ` · ${formatCurrency(req.amount, data.settings.currency, lang)}`
                            : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => decideApproval(req.id, 'approved')}
                          className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1 whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{t.dashboard.approve}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => decideApproval(req.id, 'rejected')}
                          className="h-8 px-3 rounded-lg bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-slate-600 text-xs font-medium flex items-center gap-1 whitespace-nowrap"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>{t.dashboard.reject}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Open Project Tasks subsection */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-slate-500">
                  {t.dashboard.openTasks} ({openTasks.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setActivePage('projects')}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  {t.common.open}
                </button>
              </div>

              {openTasks.length === 0 ? (
                <p className="text-sm text-slate-400 py-2">{t.dashboard.noOpenTasks}</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {openTasks.slice(0, 5).map(({ project, task }) => (
                    <div
                      key={task.id}
                      className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-900 truncate">
                            {task.title}
                          </div>
                          <div className="text-xs text-slate-500 truncate">{project.name}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleProjectTask(project.id, task.id)}
                        className="h-8 px-3 rounded-lg bg-white border border-slate-200 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700 text-slate-700 text-xs font-medium flex items-center gap-1 whitespace-nowrap shrink-0"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t.dashboard.complete}</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Recent Activities Feed */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              {t.dashboard.recentActivities}
            </h2>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>

          <div className="p-6">
            {data.activities.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center leading-relaxed">
                {t.dashboard.noActivities}
              </p>
            ) : (
              <div className="space-y-4">
                {data.activities.slice(0, 8).map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setActivePage(act.module)}
                    className="w-full text-start block group"
                  >
                    <div className="text-sm text-slate-800 group-hover:text-blue-600 leading-snug">
                      {lang === 'ar' ? act.actionAr : act.actionEn}
                    </div>
                    <div className="text-xs text-slate-400 mt-1 tabular-nums">
                      {t.nav[act.module]} · {act.actor} · {formatDateTime(act.timestamp, lang)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* 9 Core Services Grid */}
      <section aria-labelledby="core-services-heading">
        <div className="flex items-center justify-between mb-3">
          <h2 id="core-services-heading" className="text-sm font-semibold text-slate-700">
            {t.dashboard.coreServices}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {SERVICE_ITEMS.map(({ id, icon: Icon }) => {
            const count = serviceCounts[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActivePage(id)}
                className="group bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-6 text-start flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 group-hover:bg-blue-50 group-hover:border-blue-100 text-slate-700 group-hover:text-blue-600 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" strokeWidth={1.8} />
                  </div>
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {count} {t.common.records}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-600">
                    {t.nav[id]}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    {t.serviceDesc[id]}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 group-hover:text-blue-600 pt-2 border-t border-slate-100">
                  <span>{t.common.viewService}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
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
