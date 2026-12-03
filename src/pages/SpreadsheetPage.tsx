import React, { useState, useEffect } from 'react';
import { Table2, Plus, Download, Trash2, Calculator } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import {
  cellKey,
  colIndexToLetter,
  evaluateCell,
  downloadCsv,
} from '../utils/formulaEngine';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';

export const SpreadsheetPage: React.FC = () => {
  const {
    data,
    lang,
    t,
    addSheet,
    updateSheetCell,
    addSheetRow,
    deleteSheet,
    addToast,
  } = useWorkspace();

  const [activeSheetId, setActiveSheetId] = useState<string>(
    () => data.spreadsheets[0]?.id || ''
  );
  const [selectedCell, setSelectedCell] = useState<string>('A1');
  const [newSheetModalOpen, setNewSheetModalOpen] = useState(false);
  const [newSheetName, setNewSheetName] = useState('');
  const [deleteSheetId, setDeleteSheetId] = useState<string | null>(null);

  useEffect(() => {
    if (
      data.spreadsheets.length > 0 &&
      !data.spreadsheets.some((s) => s.id === activeSheetId)
    ) {
      setActiveSheetId(data.spreadsheets[0].id);
    }
  }, [data.spreadsheets, activeSheetId]);

  const activeSheet =
    data.spreadsheets.find((s) => s.id === activeSheetId) || data.spreadsheets[0] || null;

  const handleCreateSheet = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addSheet(
      newSheetName.trim() ||
        `${lang === 'ar' ? 'ورقة' : 'Sheet'} ${data.spreadsheets.length + 1}`
    );
    setActiveSheetId(created.id);
    setSelectedCell('A1');
    setNewSheetName('');
    setNewSheetModalOpen(false);
  };

  const handleExportCsv = () => {
    if (!activeSheet) return;
    const rows: string[][] = [];
    for (let r = 0; r < activeSheet.rowCount; r++) {
      const row: string[] = [];
      for (let c = 0; c < activeSheet.colCount; c++) {
        row.push(evaluateCell(cellKey(c, r), activeSheet.cells));
      }
      rows.push(row);
    }
    downloadCsv(`${activeSheet.name}.csv`, rows);
    addToast(t.toasts.exportedCsv, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.nav.spreadsheet}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.spreadsheet.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {activeSheet && (
            <>
              <button
                type="button"
                onClick={() => addSheetRow(activeSheet.id)}
                className="h-10 px-3.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium whitespace-nowrap"
              >
                {t.spreadsheet.addRow}
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="h-10 px-3.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>{t.common.exportCsv}</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setNewSheetModalOpen(true)}
            className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.spreadsheet.newSheet}</span>
          </button>
        </div>
      </div>

      {!activeSheet ? (
        <EmptyState
          icon={Table2}
          title={t.spreadsheet.emptyTitle}
          description={t.spreadsheet.emptyDesc}
          actionLabel={t.spreadsheet.newSheet}
          onAction={() => setNewSheetModalOpen(true)}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {/* Multi-Sheet Tab Bar */}
          <div className="px-4 pt-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3 overflow-x-auto">
            <div className="flex items-center gap-1.5">
              {data.spreadsheets.map((sh) => {
                const isActive = sh.id === activeSheet.id;
                return (
                  <button
                    key={sh.id}
                    type="button"
                    onClick={() => {
                      setActiveSheetId(sh.id);
                      setSelectedCell('A1');
                    }}
                    className={`px-4 py-2 text-xs font-semibold rounded-t-xl border-t border-x whitespace-nowrap ${
                      isActive
                        ? 'bg-white text-slate-900 border-slate-200 -mb-px'
                        : 'bg-transparent text-slate-500 border-transparent hover:text-slate-900'
                    }`}
                  >
                    {sh.name}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setDeleteSheetId(activeSheet.id)}
              className="mb-1.5 p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 shrink-0"
              title={t.spreadsheet.deleteSheet}
              aria-label={t.spreadsheet.deleteSheet}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Live Formula Bar */}
          <div className="px-4 py-2.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center gap-2.5 bg-white">
            <div className="flex items-center gap-2 flex-1">
              <span className="h-8 px-2.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-mono-num font-semibold flex items-center justify-center min-w-[46px]">
                {selectedCell}
              </span>
              <Calculator className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                dir="ltr"
                value={activeSheet.cells[selectedCell] ?? ''}
                onChange={(e) =>
                  updateSheetCell(activeSheet.id, selectedCell, e.target.value)
                }
                placeholder="=SUM(B2:B5)"
                className="flex-1 h-8 px-3 rounded-lg border border-slate-200 text-xs font-mono-num text-slate-900 focus:border-blue-600 focus:outline-none text-start"
              />
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {t.spreadsheet.formulaBarHint}
            </div>
          </div>

          {/* Interactive Grid */}
          <div className="overflow-x-auto" dir="ltr">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="w-11 py-2 px-2 text-center font-mono-num font-medium text-slate-400 border-r border-slate-200">
                    #
                  </th>
                  {Array.from({ length: activeSheet.colCount }).map((_, c) => (
                    <th
                      key={c}
                      className="min-w-[130px] py-2 px-3 text-center font-mono-num font-semibold text-slate-600 border-r border-slate-200 last:border-r-0"
                    >
                      {colIndexToLetter(c)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: activeSheet.rowCount }).map((_, r) => (
                  <tr key={r} className="border-b border-slate-100 last:border-b-0">
                    <td className="py-1.5 px-2 text-center font-mono-num text-slate-400 bg-slate-50/70 border-r border-slate-200">
                      {r + 1}
                    </td>
                    {Array.from({ length: activeSheet.colCount }).map((__, c) => {
                      const key = cellKey(c, r);
                      const isSelected = selectedCell === key;
                      const raw = activeSheet.cells[key] ?? '';
                      const display = isSelected
                        ? raw
                        : evaluateCell(key, activeSheet.cells);
                      const isFormula = raw.trim().startsWith('=');
                      const isNumeric = display !== '' && !Number.isNaN(Number(display));

                      return (
                        <td
                          key={key}
                          className={`p-0 border-r border-slate-100 last:border-r-0 ${
                            isSelected ? 'ring-2 ring-inset ring-blue-600 bg-blue-50/20' : ''
                          }`}
                        >
                          <input
                            type="text"
                            value={display}
                            onFocus={() => setSelectedCell(key)}
                            onChange={(e) =>
                              updateSheetCell(activeSheet.id, key, e.target.value)
                            }
                            className={`w-full h-9 px-2.5 bg-transparent text-xs focus:outline-none ${
                              isNumeric || isFormula ? 'font-mono-num' : ''
                            } ${
                              isFormula && !isSelected
                                ? 'font-semibold text-blue-700'
                                : 'text-slate-800'
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Sheet Modal */}
      <Modal
        open={newSheetModalOpen}
        onClose={() => setNewSheetModalOpen(false)}
        title={t.spreadsheet.newSheet}
        size="sm"
      >
        <form onSubmit={handleCreateSheet} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.spreadsheet.sheetNamePrompt}
            </label>
            <input
              type="text"
              required
              autoFocus
              value={newSheetName}
              onChange={(e) => setNewSheetName(e.target.value)}
              placeholder={lang === 'ar' ? 'مثال: ميزانية المشروع' : 'e.g. Q1 Budget'}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setNewSheetModalOpen(false)}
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
        open={deleteSheetId !== null}
        onClose={() => setDeleteSheetId(null)}
        onConfirm={() => {
          if (deleteSheetId) deleteSheet(deleteSheetId);
        }}
      />
    </div>
  );
};
