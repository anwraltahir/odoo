import React, { useState, useMemo } from 'react';
import { CheckSquare, Plus, Check, X, Trash2 } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { ApprovalStatus } from '../types';
import { formatCurrency, formatDateTime } from '../i18n/translations';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';

export const ApprovalsPage: React.FC = () => {
  const { data, lang, t, addApproval, decideApproval, deleteApproval } = useWorkspace();

  const [filter, setFilter] = useState<'all' | ApprovalStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [approver, setApprover] = useState(data.user.fullName);
  const [description, setDescription] = useState('');

  const filtered = useMemo(() => {
    if (filter === 'all') return data.approvals;
    return data.approvals.filter((a) => a.status === filter);
  }, [data.approvals, filter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const parsedAmount = amount.trim() ? parseFloat(amount) : undefined;
    addApproval({
      title: title.trim(),
      category: category.trim() || (lang === 'ar' ? 'إداري' : 'Operations'),
      amount: parsedAmount && !Number.isNaN(parsedAmount) ? parsedAmount : undefined,
      approver: approver.trim() || data.user.fullName,
      description: description.trim(),
    });
    setTitle('');
    setCategory('');
    setAmount('');
    setDescription('');
    setModalOpen(false);
  };

  const statusColor: Record<ApprovalStatus, string> = {
    pending: 'text-amber-600',
    approved: 'text-emerald-700',
    rejected: 'text-red-600',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.nav.approvals}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.approvals.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t.approvals.newRequest}</span>
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => {
            const count =
              tab === 'all'
                ? data.approvals.length
                : data.approvals.filter((a) => a.status === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
                  filter === tab
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.approvals.tabs[tab]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Approvals List or Empty State */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={t.approvals.emptyTitle}
          description={t.approvals.emptyDesc}
          actionLabel={t.approvals.newRequest}
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((req) => (
            <div
              key={req.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <h3 className="text-base font-semibold text-slate-900">{req.title}</h3>
                  <span className={`text-xs font-semibold ${statusColor[req.status]}`}>
                    · {t.approvals.tabs[req.status]}
                  </span>
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  {req.category} · {t.approvals.requester}: {req.requester} · {t.approvals.approver}:{' '}
                  {req.approver} · {formatDateTime(req.createdAt, lang)}
                </div>
                {req.description && (
                  <p className="text-sm text-slate-600 leading-relaxed pt-1">{req.description}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {req.amount !== undefined && req.amount > 0 && (
                  <div className="text-base font-bold text-slate-900 font-mono-num pe-2">
                    {formatCurrency(req.amount, data.settings.currency, lang)}
                  </div>
                )}

                {req.status === 'pending' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => decideApproval(req.id, 'approved')}
                      className="h-9 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{t.approvals.approve}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => decideApproval(req.id, 'rejected')}
                      className="h-9 px-3.5 rounded-xl bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{t.approvals.reject}</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setDeleteId(req.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                  aria-label={t.common.delete}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Submit Approval Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.approvals.newRequest}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.common.title}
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
                {t.common.category}
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder={lang === 'ar' ? 'مشتريات، تسويق، موارد بشرية...' : 'Procurement, Marketing...'}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.approvals.optionalAmount} ({data.settings.currency})
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm font-mono-num focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.approvals.approver}
            </label>
            <input
              type="text"
              required
              value={approver}
              onChange={(e) => setApprover(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.common.description}
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-10 px-4 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium"
            >
              {t.common.create}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteApproval(deleteId);
        }}
      />
    </div>
  );
};
