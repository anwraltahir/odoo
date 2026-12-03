import React, { useState, useMemo, useRef } from 'react';
import {
  FileText,
  Upload,
  Plus,
  Share2,
  Lock,
  Pencil,
  Trash2,
  File,
  Folder,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { DocumentItem } from '../types';
import { formatDateTime, formatFileSize } from '../i18n/translations';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';

export const DocumentsPage: React.FC = () => {
  const {
    data,
    lang,
    t,
    addDocument,
    updateDocument,
    toggleDocumentShared,
    deleteDocument,
  } = useWorkspace();

  const [selectedFolder, setSelectedFolder] = useState<string>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DocumentItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [folder, setFolder] = useState('');
  const [content, setContent] = useState('');
  const [shared, setShared] = useState(false);

  const folders = useMemo(() => {
    const set = new Set<string>();
    data.documents.forEach((d) => {
      if (d.folder.trim()) set.add(d.folder.trim());
    });
    return Array.from(set);
  }, [data.documents]);

  const filtered = useMemo(() => {
    if (selectedFolder === 'ALL') return data.documents;
    return data.documents.filter((d) => d.folder === selectedFolder);
  }, [data.documents, selectedFolder]);

  const openCreateModal = () => {
    setEditingDoc(null);
    setTitle('');
    setFolder(selectedFolder !== 'ALL' ? selectedFolder : lang === 'ar' ? 'عام' : 'General');
    setContent('');
    setShared(false);
    setModalOpen(true);
  };

  const openEditModal = (doc: DocumentItem) => {
    setEditingDoc(doc);
    setTitle(doc.title);
    setFolder(doc.folder);
    setContent(doc.content);
    setShared(doc.shared);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editingDoc) {
      updateDocument(editingDoc.id, {
        title: title.trim(),
        folder: folder.trim() || (lang === 'ar' ? 'عام' : 'General'),
        content,
        shared,
      });
    } else {
      addDocument({
        title: title.trim(),
        folder: folder.trim() || (lang === 'ar' ? 'عام' : 'General'),
        kind: 'text',
        content,
        shared,
      });
    }
    setModalOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const register = (previewText: string) => {
      addDocument({
        title: file.name,
        folder: selectedFolder !== 'ALL' ? selectedFolder : lang === 'ar' ? 'ملفات مرفوعة' : 'Uploads',
        kind: 'file',
        content:
          previewText ||
          (lang === 'ar'
            ? `ملف مسجل محلياً (${file.type || 'file'})`
            : `Locally registered file (${file.type || 'file'})`),
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type || 'application/octet-stream',
        shared: false,
      });
    };

    if (file.type.startsWith('text/') || file.name.endsWith('.md') || file.name.endsWith('.json')) {
      const reader = new FileReader();
      reader.onload = () => register(String(reader.result || '').slice(0, 4000));
      reader.readAsText(file);
    } else {
      register('');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.nav.documents}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.documents.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-10 px-4 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4" />
            <span>{t.documents.uploadFile}</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t.documents.newDoc}</span>
          </button>
        </div>
      </div>

      {/* Dynamic Folder Filter Tabs */}
      {data.documents.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedFolder('ALL')}
            className={`h-9 px-3.5 rounded-xl text-xs font-medium border whitespace-nowrap ${
              selectedFolder === 'ALL'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.common.all} ({data.documents.length})
          </button>
          {folders.map((f) => {
            const count = data.documents.filter((d) => d.folder === f).length;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setSelectedFolder(f)}
                className={`h-9 px-3.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 whitespace-nowrap ${
                  selectedFolder === f
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Folder className="w-3.5 h-3.5" />
                <span>{f}</span>
                <span className="opacity-70 tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Documents List or Empty State */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={t.documents.emptyTitle}
          description={t.documents.emptyDesc}
          actionLabel={t.documents.newDoc}
          onAction={openCreateModal}
          secondaryLabel={t.documents.uploadFile}
          onSecondaryAction={() => fileInputRef.current?.click()}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((doc) => (
            <div
              key={doc.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    {doc.kind === 'file' ? (
                      <File className="w-5 h-5" />
                    ) : (
                      <FileText className="w-5 h-5" />
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleDocumentShared(doc.id)}
                      title={t.documents.toggleShare}
                      className={`p-2 rounded-lg text-xs font-medium flex items-center gap-1 ${
                        doc.shared
                          ? 'text-blue-600 hover:bg-blue-50'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                      }`}
                    >
                      {doc.shared ? <Share2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(doc)}
                      aria-label={t.common.edit}
                      className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(doc.id)}
                      aria-label={t.common.delete}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-semibold text-slate-900 mt-3 leading-snug">
                  {doc.title}
                </h3>
                <div className="text-xs text-slate-500 mt-1">
                  {doc.folder} · {doc.shared ? t.documents.shared : t.documents.private}
                  {doc.kind === 'file' && doc.fileSize
                    ? ` · ${formatFileSize(doc.fileSize)}`
                    : ''}
                </div>
                <p className="text-sm text-slate-600 mt-3 line-clamp-3 leading-relaxed">
                  {doc.content || '—'}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span>{doc.kind === 'file' ? t.documents.fileRegistered : t.documents.textDoc}</span>
                <span className="tabular-nums">{formatDateTime(doc.updatedAt, lang)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Document Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingDoc ? t.documents.editDoc : t.documents.newDoc}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.documents.folder}
              </label>
              <input
                type="text"
                required
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.documents.content}
            </label>
            <textarea
              rows={7}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-slate-200 text-sm leading-relaxed focus:border-blue-600 focus:outline-none"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={shared}
              onChange={(e) => setShared(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span className="text-sm text-slate-700">
              {shared ? t.documents.shared : t.documents.private}
            </span>
          </label>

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
          if (deleteId) deleteDocument(deleteId);
        }}
      />
    </div>
  );
};
