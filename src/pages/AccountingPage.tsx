import React, { useState, useMemo } from 'react';
import { Wallet, Plus, Download, CheckCircle2, Trash2 } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { AccountingEntryType } from '../types';
import { formatCurrency, formatDateOnly } from '../i18n/translations';
import { downloadCsv } from '../utils/formulaEngine';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';

export const AccountingPage: React.FC = () => {
  const {
    data,
    lang,
    t,
    addAccountingEntry,
    markInvoicePaid,
    deleteAccountingEntry,
    addToast,
  } = useWorkspace();

  const [filter, setFilter] = useState<'all' | AccountingEntryType>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form state
  const [type, setType] = useState<AccountingEntryType>('income');
  const [title, setTitle] = useState('');
  const [party, setParty] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<'paid' | 'unpaid'>('paid');
  const [notes, setNotes] = useState('');

  const kpis = useMemo(() => {
    let totalRevenue = 0;
    let totalExpenses = 0;
    let unpaidInvoicesAmount = 0;
    let unpaidInvoicesCount = 0;

    for (const item of data.accounting) {
      if (item.type === 'income') {
        totalRevenue += item.amount;
      } else if (item.type === 'expense') {
        totalExpenses += item.amount;
      } else if (item.type === 'invoice') {
        if (item.status === 'paid') {
          totalRevenue += item.amount;
        } else {
          unpaidInvoicesAmount += item.amount;
          unpaidInvoicesCount += 1;
        }
      }
    }

    return {
      totalRevenue,
      totalExpenses,
      netBalance: totalRevenue - totalExpenses,
      unpaidInvoicesAmount,
      unpaidInvoicesCount,
    };
  }, [data.accounting]);

  const filtered = useMemo(() => {
    if (filter === 'all') return data.accounting;
    return data.accounting.filter((item) => item.type === filter);
  }, [data.accounting, filter]);

  const resetForm = () => {
    setType('income');
    setTitle('');
    setParty('');
    setCategory('');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setStatus('paid');
    setNotes('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!title.trim() || Number.isNaN(numAmount) || numAmount < 0) return;

    addAccountingEntry({
      type,
      title: title.trim(),
      party: party.trim() || '—',
      category: category.trim() || (lang === 'ar' ? 'عام' : 'General'),
      amount: numAmount,
      date,
      status: type === 'invoice' ? status : 'paid',
      notes: notes.trim() || undefined,
    });
    resetForm();
    setModalOpen(false);
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Type', 'Title', 'Party', 'Category', 'Amount', 'Currency', 'Date', 'Status'];
    const rows = data.accounting.map((a) => [
      a.id,
      a.type,
      a.title,
      a.party,
      a.category,
      String(a.amount),
      data.settings.currency,
      a.date,
      a.status,
    ]);
    downloadCsv('nawa-accounting.csv', [headers, ...rows]);
    addToast(t.toasts.exportedCsv, 'success');
  };

  const cur = data.settings.currency;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.nav.accounting}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.accounting.subtitle}</p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          {data.accounting.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="h-10 px-4 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>{t.common.exportCsv}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t.accounting.addEntry}</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">{t.accounting.totalRevenue}</div>
          <div className="text-2xl font-bold text-slate-900 mt-2 font-mono-num">
            {formatCurrency(kpis.totalRevenue, cur, lang)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">{t.accounting.totalExpenses}</div>
          <div className="text-2xl font-bold text-slate-900 mt-2 font-mono-num">
            {formatCurrency(kpis.totalExpenses, cur, lang)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">{t.accounting.netBalance}</div>
          <div
            className={`text-2xl font-bold mt-2 font-mono-num ${
              kpis.netBalance >= 0 ? 'text-emerald-700' : 'text-red-600'
            }`}
          >
            {formatCurrency(kpis.netBalance, cur, lang)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-500">
            {t.accounting.unpaidInvoices} ({kpis.unpaidInvoicesCount})
          </div>
          <div className="text-2xl font-bold text-amber-600 mt-2 font-mono-num">
            {formatCurrency(kpis.unpaidInvoicesAmount, cur, lang)}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {(['all', 'income', 'expense', 'invoice'] as const).map((tab) => (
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
              {t.accounting.tabs[tab]}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500 tabular-nums">
          {filtered.length} {t.common.records}
        </span>
      </div>

      {/* Ledger Table or Empty State */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title={t.accounting.emptyTitle}
          description={t.accounting.emptyDesc}
          actionLabel={t.accounting.addEntry}
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3.5 px-5 text-start">{t.common.title}</th>
                  <th className="py-3.5 px-4 text-start">{t.accounting.typeLabel}</th>
                  <th className="py-3.5 px-4 text-start">{t.accounting.partyLabel}</th>
                  <th className="py-3.5 px-4 text-start">{t.common.date}</th>
                  <th className="py-3.5 px-4 text-end">{t.common.amount}</th>
                  <th className="py-3.5 px-4 text-start">{t.common.status}</th>
                  <th className="py-3.5 px-5 text-end">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-slate-900">{item.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{item.category}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {t.accounting.tabs[item.type]}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{item.party}</td>
                    <td className="py-3.5 px-4 text-slate-500 tabular-nums whitespace-nowrap">
                      {formatDateOnly(item.date, lang)}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-end font-mono-num font-semibold whitespace-nowrap ${
                        item.type === 'expense' ? 'text-red-600' : 'text-slate-900'
                      }`}
                    >
                      {item.type === 'expense' ? '-' : '+'}
                      {formatCurrency(item.amount, cur, lang)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          item.status === 'paid' ? 'text-emerald-700' : 'text-amber-600'
                        }`}
                      >
                        {item.status === 'paid' ? t.accounting.paid : t.accounting.unpaid}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {item.type === 'invoice' && item.status === 'unpaid' && (
                          <button
                            type="button"
                            onClick={() => markInvoicePaid(item.id)}
                            className="h-8 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{t.accounting.markPaid}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteId(item.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                          aria-label={t.common.delete}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Entry / Invoice Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.accounting.addEntry}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.accounting.typeLabel}
              </label>
              <select
                value={type}
                onChange={(e) => {
                  const val = e.target.value as AccountingEntryType;
                  setType(val);
                  setStatus(val === 'invoice' ? 'unpaid' : 'paid');
                }}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:border-blue-600 focus:outline-none"
              >
                <option value="income">{t.accounting.tabs.income}</option>
                <option value="expense">{t.accounting.tabs.expense}</option>
                <option value="invoice">{t.accounting.tabs.invoice}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.common.date}
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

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
                {t.accounting.partyLabel}
              </label>
              <input
                type="text"
                value={party}
                onChange={(e) => setParty(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.common.category}
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.common.amount} ({cur})
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm font-mono-num focus:border-blue-600 focus:outline-none"
              />
            </div>
            {type === 'invoice' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {t.common.status}
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'paid' | 'unpaid')}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:border-blue-600 focus:outline-none"
                >
                  <option value="unpaid">{t.accounting.unpaid}</option>
                  <option value="paid">{t.accounting.paid}</option>
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.common.notes}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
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
              {t.common.save}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteAccountingEntry(deleteId);
        }}
      />
    </div>
  );
};
