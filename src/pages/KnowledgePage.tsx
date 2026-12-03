import React, { useState, useMemo } from 'react';
import { BookOpen, Plus, Search, Pencil, Trash2, Eye } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { KnowledgeArticle } from '../types';
import { formatDateTime } from '../i18n/translations';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';

export const KnowledgePage: React.FC = () => {
  const { data, lang, t, addArticle, updateArticle, deleteArticle } = useWorkspace();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<KnowledgeArticle | null>(null);
  const [readingArticle, setReadingArticle] = useState<KnowledgeArticle | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    data.knowledge.forEach((a) => {
      if (a.category.trim()) set.add(a.category.trim());
    });
    return Array.from(set);
  }, [data.knowledge]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.knowledge.filter((a) => {
      if (selectedCategory !== 'ALL' && a.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.content.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    });
  }, [data.knowledge, selectedCategory, query]);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setCategory(
      selectedCategory !== 'ALL'
        ? selectedCategory
        : lang === 'ar'
        ? 'إجراءات التشغيل'
        : 'SOPs'
    );
    setSummary('');
    setContent('');
    setEditorOpen(true);
  };

  const openEdit = (art: KnowledgeArticle) => {
    setEditing(art);
    setTitle(art.title);
    setCategory(art.category);
    setSummary(art.summary);
    setContent(art.content);
    setEditorOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const payload = {
      title: title.trim(),
      category: category.trim() || (lang === 'ar' ? 'عام' : 'General'),
      summary: summary.trim() || content.trim().slice(0, 140),
      content: content.trim(),
    };
    if (editing) {
      updateArticle(editing.id, payload);
    } else {
      addArticle(payload);
    }
    setEditorOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.nav.knowledge}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.knowledge.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t.knowledge.newArticle}</span>
        </button>
      </div>

      {/* Category Filter & Search */}
      {data.knowledge.length > 0 && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`h-9 px-3.5 rounded-xl text-xs font-medium border whitespace-nowrap ${
                selectedCategory === 'ALL'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t.common.all} ({data.knowledge.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`h-9 px-3.5 rounded-xl text-xs font-medium border whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.knowledge.searchPlaceholder}
              className="w-full h-9 ps-9 pe-3 rounded-xl bg-white border border-slate-200 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Articles Grid */}
      {data.knowledge.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={t.knowledge.emptyTitle}
          description={t.knowledge.emptyDesc}
          actionLabel={t.knowledge.newArticle}
          onAction={openCreate}
        />
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          {t.common.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((art) => (
            <article
              key={art.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs text-blue-700 font-medium">
                    {art.category} ·{' '}
                    <span className="text-slate-400 font-normal">
                      {art.author} · {formatDateTime(art.updatedAt, lang)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(art)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                      aria-label={t.common.edit}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(art.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                      aria-label={t.common.delete}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h2 className="text-lg font-semibold text-slate-900 mt-2 leading-snug">
                  {art.title}
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed line-clamp-3">
                  {art.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setReadingArticle(art)}
                  className="h-9 px-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{t.knowledge.readArticle}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Article Modal */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? t.knowledge.editArticle : t.knowledge.newArticle}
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
                {t.common.category}
              </label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.knowledge.summary}
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.knowledge.content}
            </label>
            <textarea
              rows={8}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-slate-200 text-sm leading-relaxed focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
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

      {/* Clean Article Reader Modal */}
      <Modal
        open={readingArticle !== null}
        onClose={() => setReadingArticle(null)}
        title={readingArticle?.title || ''}
        subtitle={
          readingArticle
            ? `${readingArticle.category} · ${t.knowledge.author}: ${readingArticle.author} · ${formatDateTime(
                readingArticle.updatedAt,
                lang
              )}`
            : undefined
        }
        size="xl"
      >
        {readingArticle && (
          <div className="space-y-4">
            {readingArticle.summary && (
              <p className="text-sm font-medium text-slate-700 pb-4 border-b border-slate-100 leading-relaxed">
                {readingArticle.summary}
              </p>
            )}
            <div className="text-sm text-slate-700 whitespace-pre-line leading-7">
              {readingArticle.content}
            </div>
            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  const art = readingArticle;
                  setReadingArticle(null);
                  openEdit(art);
                }}
                className="h-9 px-4 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {t.common.edit}
              </button>
              <button
                type="button"
                onClick={() => setReadingArticle(null)}
                className="h-9 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteArticle(deleteId);
        }}
      />
    </div>
  );
};
