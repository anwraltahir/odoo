import React, { useState, useEffect } from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export const ProfilePage: React.FC = () => {
  const { data, t, updateProfile, signOut } = useWorkspace();

  const [fullName, setFullName] = useState(data.user.fullName);
  const [email, setEmail] = useState(data.user.email);
  const [jobTitle, setJobTitle] = useState(data.user.jobTitle);
  const [department, setDepartment] = useState(data.user.department);

  useEffect(() => {
    setFullName(data.user.fullName);
    setEmail(data.user.email);
    setJobTitle(data.user.jobTitle);
    setDepartment(data.user.department);
  }, [data.user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      jobTitle: jobTitle.trim(),
      department: department.trim(),
    });
  };

  const userInitial = data.user.fullName.trim().slice(0, 1) || 'ن';

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t.nav.profile}</h1>
        <p className="text-sm text-slate-500 mt-1">{t.profile.subtitle}</p>
      </div>

      {/* Identity Card & Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white text-xl font-bold flex items-center justify-center shrink-0">
            {userInitial}
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-slate-900 truncate">
              {data.user.fullName}
            </h2>
            <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>
                {t.roles[data.user.role]} · {data.user.email}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.profile.fullName}
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.profile.email}
              </label>
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-start focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.profile.jobTitle}
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.profile.department}
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium"
            >
              {t.profile.saveProfile}
            </button>
          </div>
        </form>
      </div>

      {/* Session / Sign Out */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{t.profile.sessionTitle}</h2>
          <p className="text-sm text-slate-500 mt-1">{t.profile.sessionDesc}</p>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="h-10 px-4 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-700 text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.profile.signOut}</span>
        </button>
      </div>
    </div>
  );
};
