import React, { useState } from 'react';
import { Briefcase, Plus, MessageSquare, Trash2, Pencil } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { CrmDeal, CrmLog, CrmStage } from '../types';
import { formatCurrency, formatDateTime } from '../i18n/translations';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';

const STAGES: CrmStage[] = ['lead', 'qualified', 'proposal', 'negotiation', 'won'];

export const CrmPage: React.FC = () => {
  const {
    data,
    lang,
    t,
    addDeal,
    updateDeal,
    changeDealStage,
    addDealLog,
    deleteDeal,
  } = useWorkspace();

  const [dealModalOpen, setDealModalOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<CrmDeal | null>(null);
  const [logsDealId, setLogsDealId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Deal form
  const [title, setTitle] = useState('');
  const [client, setClient] = useState('');
  const [value, setValue] = useState('');
  const [stage, setStage] = useState<CrmStage>('lead');
  const [owner, setOwner] = useState(data.user.fullName);
  const [expectedClose, setExpectedClose] = useState('');

  // Log form
  const [logType, setLogType] = useState<CrmLog['type']>('call');
  const [logSummary, setLogSummary] = useState('');

  const activeLogsDeal = logsDealId
    ? data.deals.find((d) => d.id === logsDealId) || null
    : null;

  const openCreateDeal = () => {
    setEditingDeal(null);
    setTitle('');
    setClient('');
    setValue('');
    setStage('lead');
    setOwner(data.user.fullName);
    setExpectedClose('');
    setDealModalOpen(true);
  };

  const openEditDeal = (deal: CrmDeal) => {
    setEditingDeal(deal);
    setTitle(deal.title);
    setClient(deal.client);
    setValue(String(deal.value));
    setStage(deal.stage);
    setOwner(deal.owner);
    setExpectedClose(deal.expectedClose || '');
    setDealModalOpen(true);
  };

  const handleSaveDeal = (e: React.FormEvent) => {
    e.preventDefault();
    const numVal = parseFloat(value);
    if (!title.trim() || !client.trim() || Number.isNaN(numVal)) return;
    const payload = {
      title: title.trim(),
      client: client.trim(),
      value: numVal,
      stage,
      owner: owner.trim() || data.user.fullName,
      expectedClose: expectedClose || undefined,
    };
    if (editingDeal) {
      updateDeal(editingDeal.id, payload);
    } else {
      addDeal(payload);
    }
    setDealModalOpen(false);
  };

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLogsDeal || !logSummary.trim()) return;
    addDealLog(activeLogsDeal.id, { type: logType, summary: logSummary.trim() });
    setLogSummary('');
  };

  const cur = data.settings.currency;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.nav.crm}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.crm.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreateDeal}
          className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t.crm.addDeal}</span>
        </button>
      </div>

      {/* 5-Column Kanban Sales Pipeline or Empty State */}
      {data.deals.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={t.crm.emptyTitle}
          description={t.crm.emptyDesc}
          actionLabel={t.crm.addDeal}
          onAction={openCreateDeal}
        />
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 min-w-[280px]">
            {STAGES.map((st) => {
              const stageDeals = data.deals.filter((d) => d.stage === st);
              const totalVal = stageDeals.reduce((sum, d) => sum + d.value, 0);
              return (
                <div
                  key={st}
                  className="bg-slate-100/70 border border-slate-200/80 rounded-2xl p-3.5 flex flex-col gap-3 min-h-[260px]"
                >
                  {/* Column Header */}
                  <div className="px-1 pb-2 border-b border-slate-200/80">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-sm font-semibold text-slate-900">
                        {t.crm.stages[st]}
                      </h2>
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        {stageDeals.length}
                      </span>
                    </div>
                    <div className="text-xs font-mono-num text-slate-500 mt-1">
                      {formatCurrency(totalVal, cur, lang)}
                    </div>
                  </div>

                  {/* Deal Cards */}
                  <div className="space-y-3 flex-1">
                    {stageDeals.map((deal) => (
                      <div
                        key={deal.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                              {deal.title}
                            </h3>
                            <div className="text-xs text-slate-500 mt-0.5 truncate">
                              {deal.client}
                            </div>
                          </div>
                          <div className="flex items-center shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditDeal(deal)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                              aria-label={t.common.edit}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteId(deal.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                              aria-label={t.common.delete}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="text-sm font-bold text-slate-900 font-mono-num">
                          {formatCurrency(deal.value, cur, lang)}
                        </div>

                        <div className="pt-2 border-t border-slate-100 space-y-2">
                          <select
                            aria-label={t.crm.stage}
                            value={deal.stage}
                            onChange={(e) => changeDealStage(deal.id, e.target.value as CrmStage)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
                          >
                            {STAGES.map((opt) => (
                              <option key={opt} value={opt}>
                                {t.crm.stages[opt]}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => setLogsDealId(deal.id)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center justify-between"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                              <span>{t.crm.logs}</span>
                            </span>
                            <span className="tabular-nums text-slate-400">{deal.logs.length}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add / Edit Deal Modal */}
      <Modal
        open={dealModalOpen}
        onClose={() => setDealModalOpen(false)}
        title={editingDeal ? t.crm.editDeal : t.crm.addDeal}
      >
        <form onSubmit={handleSaveDeal} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.crm.dealTitle}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.crm.client}
              </label>
              <input
                type="text"
                required
                value={client}
                onChange={(e) => setClient(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.crm.value} ({cur})
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm font-mono-num focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.crm.stage}
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as CrmStage)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:border-blue-600 focus:outline-none"
              >
                {STAGES.map((st) => (
                  <option key={st} value={st}>
                    {t.crm.stages[st]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.crm.owner}
              </label>
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.crm.expectedClose}
            </label>
            <input
              type="date"
              value={expectedClose}
              onChange={(e) => setExpectedClose(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setDealModalOpen(false)}
              className="h-10 px-4 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium"
            >
              {t.common.save}
            </button>
          </div>
        </form>
      </Modal>

      {/* Communication Logs Modal */}
      <Modal
        open={activeLogsDeal !== null}
        onClose={() => setLogsDealId(null)}
        title={t.crm.logs}
        subtitle={activeLogsDeal ? `${activeLogsDeal.title} · ${activeLogsDeal.client}` : undefined}
        size="lg"
      >
        {activeLogsDeal && (
          <div className="space-y-5">
            <form onSubmit={handleAddLog} className="space-y-3 pb-5 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                {(['call', 'meeting', 'note'] as const).map((lt) => (
                  <button
                    key={lt}
                    type="button"
                    onClick={() => setLogType(lt)}
                    className={`h-8 px-3 rounded-lg text-xs font-medium border ${
                      logType === lt
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {t.crm.logTypes[lt]}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={logSummary}
                  onChange={(e) => setLogSummary(e.target.value)}
                  placeholder={t.crm.logPlaceholder}
                  className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium whitespace-nowrap shrink-0"
                >
                  {t.crm.addLog}
                </button>
              </div>
            </form>

            {activeLogsDeal.logs.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">{t.crm.noLogs}</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {activeLogsDeal.logs.map((lg) => (
                  <div key={lg.id} className="py-3 first:pt-0">
                    <div className="text-xs font-semibold text-blue-700">
                      {t.crm.logTypes[lg.type]} ·{' '}
                      <span className="font-normal text-slate-400 tabular-nums">
                        {formatDateTime(lg.createdAt, lang)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 mt-1 leading-relaxed">{lg.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteDeal(deleteId);
        }}
      />
    </div>
  );
};
