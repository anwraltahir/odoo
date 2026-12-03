import React, { useState } from 'react';
import { Hexagon, Languages, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export const AuthScreen: React.FC = () => {
  const { lang, t, toggleLanguage, signInLocal } = useWorkspace();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('admin@workspace.local');
  const [password, setPassword] = useState('••••••••••••');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signInLocal(email, mode === 'signup' ? fullName : undefined);
  };

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-4 sm:p-8">
      <div className="max-w-md w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
            <Hexagon className="w-5 h-5" strokeWidth={2} />
          </div>
          <span className="text-base font-bold text-slate-900">{t.brandName}</span>
        </div>
        <button
          type="button"
          onClick={toggleLanguage}
          className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
        >
          <Languages className="w-3.5 h-3.5 text-slate-500" />
          <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
        </button>
      </div>

      <div className="max-w-md w-full mx-auto my-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg whitespace-nowrap ${
                mode === 'signin'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.auth.signInTab}
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg whitespace-nowrap ${
                mode === 'signup'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.auth.createAccountTab}
            </button>
          </div>

          <h1 className="text-xl font-bold text-slate-900">
            {mode === 'signin' ? t.auth.welcomeBack : t.auth.createTitle}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{t.brandSubtitle}</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t.auth.fullName}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={lang === 'ar' ? 'مثال: ابو سليمان' : 'e.g. Abu Sulaiman'}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.auth.email}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                dir="ltr"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:border-blue-600 focus:outline-none text-start"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.auth.password}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                dir="ltr"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:border-blue-600 focus:outline-none text-start"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium flex items-center justify-center gap-2"
            >
              <span>{mode === 'signin' ? t.auth.signInBtn : t.auth.createBtn}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => signInLocal('admin@workspace.local', 'ابو سليمان')}
              className="w-full h-10 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-medium"
            >
              {t.auth.quickAdminBtn}
            </button>
          </div>
        </div>

        <div className="mt-4 bg-white border border-slate-200 rounded-2xl p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-semibold text-slate-900">{t.auth.localNoteTitle}</div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t.auth.localNoteDesc}</p>
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-slate-400">
        {t.brandName} · {lang === 'ar' ? 'بيئة عمل محلية آمنة' : 'Local Workspace Environment'}
      </div>
    </div>
  );
};
