import React, { useState } from 'react';
import {
  FolderKanban,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  Calendar,
  Pencil,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { ProjectItem } from '../types';
import { formatDateOnly } from '../i18n/translations';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';

export const ProjectsPage: React.FC = () => {
  const {
    data,
    lang,
    t,
    addProject,
    updateProject,
    deleteProject,
    addProjectTask,
    toggleProjectTask,
    deleteProjectTask,
  } = useWorkspace();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [taskInputs, setTaskInputs] = useState<Record<string, string>>({});

  const [name, setName] = useState('');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date(Date.now() + 14 * 86400000);
    return d.toISOString().split('T')[0];
  });
  const [description, setDescription] = useState('');

  const openCreate = () => {
    setEditingProject(null);
    setName('');
    setDueDate(new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]);
    setDescription('');
    setModalOpen(true);
  };

  const openEdit = (p: ProjectItem) => {
    setEditingProject(p);
    setName(p.name);
    setDueDate(p.dueDate);
    setDescription(p.description);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingProject) {
      updateProject(editingProject.id, {
        name: name.trim(),
        dueDate,
        description: description.trim(),
      });
    } else {
      addProject({
        name: name.trim(),
        dueDate,
        description: description.trim(),
      });
    }
    setModalOpen(false);
  };

  const handleAddTask = (e: React.FormEvent, projectId: string) => {
    e.preventDefault();
    const val = taskInputs[projectId] || '';
    if (!val.trim()) return;
    addProjectTask(projectId, val);
    setTaskInputs((prev) => ({ ...prev, [projectId]: '' }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.nav.projects}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.projects.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t.projects.newProject}</span>
        </button>
      </div>

      {/* Projects Grid */}
      {data.projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={t.projects.emptyTitle}
          description={t.projects.emptyDesc}
          actionLabel={t.projects.newProject}
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {data.projects.map((project) => {
            const total = project.tasks.length;
            const completed = project.tasks.filter((tk) => tk.completed).length;
            const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

            return (
              <div
                key={project.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold text-slate-900">{project.name}</h2>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {t.projects.dueDate}: {formatDateOnly(project.dueDate, lang)}
                        </span>
                        <span>·</span>
                        <span>
                          {completed}/{total} {t.projects.tasksCount}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(project)}
                        className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                        aria-label={t.common.edit}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(project.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                        aria-label={t.common.delete}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {project.description && (
                    <p className="text-sm text-slate-600 leading-relaxed">{project.description}</p>
                  )}

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-600">{t.projects.progress}</span>
                      <span className="font-semibold text-slate-900 font-mono-num">
                        {percent}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  {/* Tasks List */}
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    {project.tasks.length === 0 ? (
                      <p className="text-xs text-slate-400 py-2">{t.projects.noTasks}</p>
                    ) : (
                      project.tasks.map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center justify-between gap-2 py-1.5 group"
                        >
                          <button
                            type="button"
                            onClick={() => toggleProjectTask(project.id, task.id)}
                            className="flex items-center gap-2.5 text-start min-w-0 flex-1"
                          >
                            {task.completed ? (
                              <CheckSquare className="w-4 h-4 text-blue-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-300 group-hover:text-slate-500 shrink-0" />
                            )}
                            <span
                              className={`text-sm truncate ${
                                task.completed
                                  ? 'line-through text-slate-400'
                                  : 'text-slate-800'
                              }`}
                            >
                              {task.title}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProjectTask(project.id, task.id)}
                            className="p-1 rounded-lg text-slate-300 hover:text-red-600 hover:bg-red-50 shrink-0"
                            aria-label={t.common.delete}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Add Task Inline Form */}
                <form
                  onSubmit={(e) => handleAddTask(e, project.id)}
                  className="flex items-center gap-2 pt-3 border-t border-slate-100"
                >
                  <input
                    type="text"
                    value={taskInputs[project.id] || ''}
                    onChange={(e) =>
                      setTaskInputs((prev) => ({ ...prev, [project.id]: e.target.value }))
                    }
                    placeholder={t.projects.addTaskPlaceholder}
                    className="flex-1 h-9 px-3 rounded-xl border border-slate-200 text-xs focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-9 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shrink-0"
                  >
                    {t.projects.addTask}
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Project Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProject ? t.projects.editProject : t.projects.newProject}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.projects.projectName}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.projects.dueDate}
            </label>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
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
              {t.common.save}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteProject(deleteId);
        }}
      />
    </div>
  );
};
