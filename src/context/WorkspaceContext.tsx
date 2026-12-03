import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  WorkspaceData,
  Language,
  PageId,
  ToastMessage,
  AccountingEntry,
  DocumentItem,
  ApprovalRequest,
  SignatureRequest,
  ContactItem,
  CrmDeal,
  CrmStage,
  CrmLog,
  ProjectItem,
  SpreadsheetSheet,
  KnowledgeArticle,
  WorkspaceSettings,
  UserProfile,
  UserRole,
} from '../types';
import { createEmptyWorkspaceData, createSandboxWorkspaceData } from '../data/sandboxData';
import { translations } from '../i18n/translations';
import { createId, generateVerificationCode } from '../utils/formulaEngine';

const STORAGE_KEY = 'nawa_business_suite_v1';

interface WorkspaceContextValue {
  data: WorkspaceData;
  lang: Language;
  t: (typeof translations)['ar'];
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  toggleLanguage: () => void;
  setLanguage: (lang: Language) => void;
  toasts: ToastMessage[];
  addToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  // Global actions
  loadSandboxData: () => void;
  clearAllData: () => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;

  // Auth & Profile
  signOut: () => void;
  signInLocal: (email: string, fullName?: string) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;

  // Settings & RBAC
  updateSettings: (updates: Partial<WorkspaceSettings>) => void;
  addMember: (name: string, email: string, role: UserRole) => void;
  updateMemberRole: (id: string, role: UserRole) => void;
  removeMember: (id: string) => void;

  // 1. Accounting
  addAccountingEntry: (entry: Omit<AccountingEntry, 'id' | 'createdAt'>) => void;
  markInvoicePaid: (id: string) => void;
  deleteAccountingEntry: (id: string) => void;

  // 2. Documents
  addDocument: (doc: Omit<DocumentItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateDocument: (id: string, updates: Partial<DocumentItem>) => void;
  toggleDocumentShared: (id: string) => void;
  deleteDocument: (id: string) => void;

  // 3. Approvals
  addApproval: (req: Omit<ApprovalRequest, 'id' | 'status' | 'createdAt' | 'requester'>) => void;
  decideApproval: (id: string, decision: 'approved' | 'rejected') => void;
  deleteApproval: (id: string) => void;

  // 4. Sign
  addSignatureRequest: (
    req: Omit<SignatureRequest, 'id' | 'verificationCode' | 'status' | 'createdAt'>
  ) => void;
  applySignature: (id: string, dataUrl: string) => void;
  deleteSignatureRequest: (id: string) => void;

  // 5. Contacts
  addContact: (contact: Omit<ContactItem, 'id' | 'createdAt'>) => void;
  updateContact: (id: string, updates: Partial<ContactItem>) => void;
  deleteContact: (id: string) => void;

  // 6. CRM
  addDeal: (deal: Omit<CrmDeal, 'id' | 'logs' | 'createdAt'>) => void;
  updateDeal: (id: string, updates: Partial<CrmDeal>) => void;
  changeDealStage: (id: string, stage: CrmStage) => void;
  addDealLog: (dealId: string, log: Omit<CrmLog, 'id' | 'createdAt'>) => void;
  deleteDeal: (id: string) => void;

  // 7. Projects
  addProject: (project: Omit<ProjectItem, 'id' | 'tasks' | 'createdAt'>) => void;
  updateProject: (id: string, updates: Partial<ProjectItem>) => void;
  deleteProject: (id: string) => void;
  addProjectTask: (projectId: string, title: string) => void;
  toggleProjectTask: (projectId: string, taskId: string) => void;
  deleteProjectTask: (projectId: string, taskId: string) => void;

  // 8. Spreadsheet
  addSheet: (name: string) => SpreadsheetSheet;
  updateSheetCell: (sheetId: string, cell: string, value: string) => void;
  addSheetRow: (sheetId: string) => void;
  renameSheet: (sheetId: string, name: string) => void;
  deleteSheet: (sheetId: string) => void;

  // 9. Knowledge
  addArticle: (article: Omit<KnowledgeArticle, 'id' | 'author' | 'createdAt' | 'updatedAt'>) => void;
  updateArticle: (id: string, updates: Partial<KnowledgeArticle>) => void;
  deleteArticle: (id: string) => void;

  // Counts
  serviceCounts: Record<
    | 'accounting'
    | 'documents'
    | 'approvals'
    | 'sign'
    | 'contacts'
    | 'crm'
    | 'projects'
    | 'spreadsheet'
    | 'knowledge',
    number
  >;
  totalRecordsCount: number;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function loadInitialData(): WorkspaceData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WorkspaceData;
      if (parsed && parsed.settings && parsed.user) {
        return parsed;
      }
    }
  } catch {
    // ignore storage parse failure
  }
  return createEmptyWorkspaceData('ar');
}

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<WorkspaceData>(loadInitialData);
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const lang = data.settings.language;
  const t = translations[lang];

  // Sync HTML dir & lang
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota error
    }
  }, [data]);

  const addToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = createId('toast');
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const appendActivity = (
    prev: WorkspaceData,
    module: PageId,
    actionAr: string,
    actionEn: string
  ) => {
    return [
      {
        id: createId('act'),
        module,
        actionAr,
        actionEn,
        actor: prev.user.fullName,
        timestamp: new Date().toISOString(),
      },
      ...prev.activities,
    ].slice(0, 60);
  };

  const appendNotification = (
    prev: WorkspaceData,
    module: PageId,
    titleAr: string,
    titleEn: string,
    messageAr: string,
    messageEn: string
  ) => {
    return [
      {
        id: createId('ntf'),
        module,
        titleAr,
        titleEn,
        messageAr,
        messageEn,
        read: false,
        timestamp: new Date().toISOString(),
      },
      ...prev.notifications,
    ].slice(0, 30);
  };

  const setLanguage = useCallback((newLang: Language) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, language: newLang },
    }));
  }, []);

  const toggleLanguage = useCallback(() => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        language: prev.settings.language === 'ar' ? 'en' : 'ar',
      },
    }));
  }, []);

  const loadSandboxData = useCallback(() => {
    setData((prev) => createSandboxWorkspaceData(prev));
    addToast(translations[lang].toasts.sandboxLoaded, 'success');
  }, [addToast, lang]);

  const clearAllData = useCallback(() => {
    setData((prev) => ({
      ...createEmptyWorkspaceData(prev.settings.language),
      settings: prev.settings,
      user: prev.user,
      isAuthenticated: true,
    }));
    addToast(translations[lang].toasts.dataCleared, 'info');
  }, [addToast, lang]);

  const markAllNotificationsRead = useCallback(() => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  // Auth & Profile
  const signOut = useCallback(() => {
    setData((prev) => ({ ...prev, isAuthenticated: false }));
    addToast(translations[lang].toasts.signedOut, 'info');
  }, [addToast, lang]);

  const signInLocal = useCallback(
    (email: string, fullName?: string) => {
      setData((prev) => ({
        ...prev,
        isAuthenticated: true,
        user: {
          ...prev.user,
          email: email.trim() || prev.user.email,
          fullName: fullName?.trim() || prev.user.fullName,
        },
      }));
      setActivePage('dashboard');
      addToast(translations[lang].toasts.signedIn, 'success');
    },
    [addToast, lang]
  );

  const updateProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      setData((prev) => {
        const nextUser = { ...prev.user, ...updates };
        return {
          ...prev,
          user: nextUser,
          members: prev.members.map((m) =>
            m.id === 'member_admin_default'
              ? { ...m, name: nextUser.fullName, email: nextUser.email }
              : m
          ),
          activities: appendActivity(
            prev,
            'profile',
            'تحديث بيانات الملف الشخصي',
            'Updated personal profile information'
          ),
        };
      });
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  // Settings & RBAC
  const updateSettings = useCallback(
    (updates: Partial<WorkspaceSettings>) => {
      setData((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...updates },
        activities: appendActivity(
          prev,
          'settings',
          'تحديث إعدادات مساحة العمل',
          'Updated workspace settings'
        ),
      }));
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const addMember = useCallback(
    (name: string, email: string, role: UserRole) => {
      setData((prev) => ({
        ...prev,
        members: [
          ...prev.members,
          { id: createId('mem'), name, email, role, addedAt: new Date().toISOString() },
        ],
        activities: appendActivity(
          prev,
          'settings',
          `إضافة عضو جديد: ${name} (${role})`,
          `Added workspace member: ${name} (${role})`
        ),
      }));
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const updateMemberRole = useCallback(
    (id: string, role: UserRole) => {
      setData((prev) => {
        const target = prev.members.find((m) => m.id === id);
        return {
          ...prev,
          members: prev.members.map((m) => (m.id === id ? { ...m, role } : m)),
          activities: appendActivity(
            prev,
            'settings',
            `تغيير صلاحية ${target?.name || ''} إلى ${role}`,
            `Changed role for ${target?.name || ''} to ${role}`
          ),
        };
      });
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const removeMember = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.members.find((m) => m.id === id);
        return {
          ...prev,
          members: prev.members.filter((m) => m.id !== id),
          activities: appendActivity(
            prev,
            'settings',
            `إزالة العضو: ${target?.name || ''}`,
            `Removed member: ${target?.name || ''}`
          ),
        };
      });
      addToast(translations[lang].toasts.deleted, 'info');
    },
    [addToast, lang]
  );

  // 1. Accounting
  const addAccountingEntry = useCallback(
    (entry: Omit<AccountingEntry, 'id' | 'createdAt'>) => {
      setData((prev) => {
        const item: AccountingEntry = {
          ...entry,
          id: createId('acc'),
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          accounting: [item, ...prev.accounting],
          activities: appendActivity(
            prev,
            'accounting',
            `إضافة قيد محاسبي: ${entry.title}`,
            `Added accounting entry: ${entry.title}`
          ),
        };
      });
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const markInvoicePaid = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.accounting.find((a) => a.id === id);
        return {
          ...prev,
          accounting: prev.accounting.map((a) => (a.id === id ? { ...a, status: 'paid' } : a)),
          activities: appendActivity(
            prev,
            'accounting',
            `تسجيل سداد الفاتورة: ${target?.title || ''}`,
            `Marked invoice as paid: ${target?.title || ''}`
          ),
          notifications: appendNotification(
            prev,
            'accounting',
            'تم سداد فاتورة',
            'Invoice Paid',
            `تم تحديث حالة "${target?.title || ''}" إلى مدفوعة.`,
            `"${target?.title || ''}" has been marked as paid.`
          ),
        };
      });
      addToast(translations[lang].toasts.markedPaid, 'success');
    },
    [addToast, lang]
  );

  const deleteAccountingEntry = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.accounting.find((a) => a.id === id);
        return {
          ...prev,
          accounting: prev.accounting.filter((a) => a.id !== id),
          activities: appendActivity(
            prev,
            'accounting',
            `حذف قيد محاسبي: ${target?.title || ''}`,
            `Deleted accounting entry: ${target?.title || ''}`
          ),
        };
      });
      addToast(translations[lang].toasts.deleted, 'info');
    },
    [addToast, lang]
  );

  // 2. Documents
  const addDocument = useCallback(
    (doc: Omit<DocumentItem, 'id' | 'createdAt' | 'updatedAt'>) => {
      setData((prev) => {
        const now = new Date().toISOString();
        const item: DocumentItem = {
          ...doc,
          id: createId('doc'),
          createdAt: now,
          updatedAt: now,
        };
        return {
          ...prev,
          documents: [item, ...prev.documents],
          activities: appendActivity(
            prev,
            'documents',
            `إنشاء مستند: ${doc.title}`,
            `Created document: ${doc.title}`
          ),
        };
      });
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const updateDocument = useCallback(
    (id: string, updates: Partial<DocumentItem>) => {
      setData((prev) => ({
        ...prev,
        documents: prev.documents.map((d) =>
          d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d
        ),
        activities: appendActivity(
          prev,
          'documents',
          `تحديث مستند: ${updates.title || ''}`,
          `Updated document: ${updates.title || ''}`
        ),
      }));
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const toggleDocumentShared = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.documents.find((d) => d.id === id);
        const nextShared = !target?.shared;
        return {
          ...prev,
          documents: prev.documents.map((d) =>
            d.id === id ? { ...d, shared: nextShared, updatedAt: new Date().toISOString() } : d
          ),
          activities: appendActivity(
            prev,
            'documents',
            `تغيير مشاركة المستند "${target?.title || ''}" إلى ${nextShared ? 'مشترك' : 'خاص'}`,
            `Set document "${target?.title || ''}" to ${nextShared ? 'Shared' : 'Private'}`
          ),
        };
      });
      addToast(translations[lang].toasts.saved, 'info');
    },
    [addToast, lang]
  );

  const deleteDocument = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.documents.find((d) => d.id === id);
        return {
          ...prev,
          documents: prev.documents.filter((d) => d.id !== id),
          activities: appendActivity(
            prev,
            'documents',
            `حذف مستند: ${target?.title || ''}`,
            `Deleted document: ${target?.title || ''}`
          ),
        };
      });
      addToast(translations[lang].toasts.deleted, 'info');
    },
    [addToast, lang]
  );

  // 3. Approvals
  const addApproval = useCallback(
    (req: Omit<ApprovalRequest, 'id' | 'status' | 'createdAt' | 'requester'>) => {
      setData((prev) => {
        const item: ApprovalRequest = {
          ...req,
          id: createId('apr'),
          requester: prev.user.fullName,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          approvals: [item, ...prev.approvals],
          activities: appendActivity(
            prev,
            'approvals',
            `تقديم طلب موافقة: ${req.title}`,
            `Submitted approval request: ${req.title}`
          ),
          notifications: appendNotification(
            prev,
            'approvals',
            'طلب موافقة جديد',
            'New Approval Request',
            `تم إنشاء طلب "${req.title}" بانتظار اعتماد ${req.approver}.`,
            `"${req.title}" is pending approval by ${req.approver}.`
          ),
        };
      });
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const decideApproval = useCallback(
    (id: string, decision: 'approved' | 'rejected') => {
      setData((prev) => {
        const target = prev.approvals.find((a) => a.id === id);
        return {
          ...prev,
          approvals: prev.approvals.map((a) =>
            a.id === id ? { ...a, status: decision, decidedAt: new Date().toISOString() } : a
          ),
          activities: appendActivity(
            prev,
            'approvals',
            `${decision === 'approved' ? 'اعتماد' : 'رفض'} الطلب: ${target?.title || ''}`,
            `${decision === 'approved' ? 'Approved' : 'Rejected'} request: ${target?.title || ''}`
          ),
          notifications: appendNotification(
            prev,
            'approvals',
            decision === 'approved' ? 'تم اعتماد الطلب' : 'تم رفض الطلب',
            decision === 'approved' ? 'Request Approved' : 'Request Rejected',
            `تم ${decision === 'approved' ? 'اعتماد' : 'رفض'} طلب "${target?.title || ''}".`,
            `Approval request "${target?.title || ''}" was ${decision}.`
          ),
        };
      });
      addToast(
        decision === 'approved'
          ? translations[lang].toasts.approved
          : translations[lang].toasts.rejected,
        decision === 'approved' ? 'success' : 'info'
      );
    },
    [addToast, lang]
  );

  const deleteApproval = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.approvals.find((a) => a.id === id);
        return {
          ...prev,
          approvals: prev.approvals.filter((a) => a.id !== id),
          activities: appendActivity(
            prev,
            'approvals',
            `حذف طلب موافقة: ${target?.title || ''}`,
            `Deleted approval request: ${target?.title || ''}`
          ),
        };
      });
      addToast(translations[lang].toasts.deleted, 'info');
    },
    [addToast, lang]
  );

  // 4. Sign
  const addSignatureRequest = useCallback(
    (req: Omit<SignatureRequest, 'id' | 'verificationCode' | 'status' | 'createdAt'>) => {
      setData((prev) => {
        const code = generateVerificationCode();
        const item: SignatureRequest = {
          ...req,
          id: createId('sig'),
          verificationCode: code,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          signatures: [item, ...prev.signatures],
          activities: appendActivity(
            prev,
            'sign',
            `إنشاء طلب توقيع: ${req.documentTitle} (${code})`,
            `Created signature request: ${req.documentTitle} (${code})`
          ),
          notifications: appendNotification(
            prev,
            'sign',
            'طلب توقيع جديد',
            'New Signature Request',
            `تم إصدار طلب توقيع لمستند "${req.documentTitle}" للموقّع ${req.signerName}.`,
            `Signature request created for "${req.documentTitle}" (${req.signerName}).`
          ),
        };
      });
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const applySignature = useCallback(
    (id: string, dataUrl: string) => {
      setData((prev) => {
        const target = prev.signatures.find((s) => s.id === id);
        const signedAt = new Date().toISOString();
        return {
          ...prev,
          signatures: prev.signatures.map((s) =>
            s.id === id
              ? { ...s, status: 'signed', signatureDataUrl: dataUrl, signedAt }
              : s
          ),
          activities: appendActivity(
            prev,
            'sign',
            `توقيع المستند إلكترونياً: ${target?.documentTitle || ''}`,
            `Signed document electronically: ${target?.documentTitle || ''}`
          ),
          notifications: appendNotification(
            prev,
            'sign',
            'اكتمل التوقيع الإلكتروني',
            'Document Signed',
            `تم توثيق توقيع "${target?.documentTitle || ''}" برمز ${target?.verificationCode || ''}.`,
            `"${target?.documentTitle || ''}" was signed and verified (${target?.verificationCode || ''}).`
          ),
        };
      });
      addToast(translations[lang].toasts.signed, 'success');
    },
    [addToast, lang]
  );

  const deleteSignatureRequest = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.signatures.find((s) => s.id === id);
        return {
          ...prev,
          signatures: prev.signatures.filter((s) => s.id !== id),
          activities: appendActivity(
            prev,
            'sign',
            `حذف طلب توقيع: ${target?.documentTitle || ''}`,
            `Deleted signature request: ${target?.documentTitle || ''}`
          ),
        };
      });
      addToast(translations[lang].toasts.deleted, 'info');
    },
    [addToast, lang]
  );

  // 5. Contacts
  const addContact = useCallback(
    (contact: Omit<ContactItem, 'id' | 'createdAt'>) => {
      setData((prev) => ({
        ...prev,
        contacts: [{ ...contact, id: createId('cnt'), createdAt: new Date().toISOString() }, ...prev.contacts],
        activities: appendActivity(
          prev,
          'contacts',
          `إضافة جهة اتصال: ${contact.name}`,
          `Added contact: ${contact.name}`
        ),
      }));
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const updateContact = useCallback(
    (id: string, updates: Partial<ContactItem>) => {
      setData((prev) => ({
        ...prev,
        contacts: prev.contacts.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        activities: appendActivity(
          prev,
          'contacts',
          `تحديث جهة اتصال: ${updates.name || ''}`,
          `Updated contact: ${updates.name || ''}`
        ),
      }));
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const deleteContact = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.contacts.find((c) => c.id === id);
        return {
          ...prev,
          contacts: prev.contacts.filter((c) => c.id !== id),
          activities: appendActivity(
            prev,
            'contacts',
            `حذف جهة اتصال: ${target?.name || ''}`,
            `Deleted contact: ${target?.name || ''}`
          ),
        };
      });
      addToast(translations[lang].toasts.deleted, 'info');
    },
    [addToast, lang]
  );

  // 6. CRM
  const addDeal = useCallback(
    (deal: Omit<CrmDeal, 'id' | 'logs' | 'createdAt'>) => {
      setData((prev) => ({
        ...prev,
        deals: [
          { ...deal, id: createId('deal'), logs: [], createdAt: new Date().toISOString() },
          ...prev.deals,
        ],
        activities: appendActivity(
          prev,
          'crm',
          `إضافة صفقة مبيعات: ${deal.title}`,
          `Created CRM deal: ${deal.title}`
        ),
      }));
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const updateDeal = useCallback(
    (id: string, updates: Partial<CrmDeal>) => {
      setData((prev) => ({
        ...prev,
        deals: prev.deals.map((d) => (d.id === id ? { ...d, ...updates } : d)),
        activities: appendActivity(
          prev,
          'crm',
          `تحديث صفقة: ${updates.title || ''}`,
          `Updated CRM deal: ${updates.title || ''}`
        ),
      }));
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const changeDealStage = useCallback(
    (id: string, stage: CrmStage) => {
      setData((prev) => {
        const target = prev.deals.find((d) => d.id === id);
        return {
          ...prev,
          deals: prev.deals.map((d) => (d.id === id ? { ...d, stage } : d)),
          activities: appendActivity(
            prev,
            'crm',
            `نقل الصفقة "${target?.title || ''}" إلى مرحلة ${translations.ar.crm.stages[stage]}`,
            `Moved deal "${target?.title || ''}" to ${translations.en.crm.stages[stage]}`
          ),
        };
      });
    },
    []
  );

  const addDealLog = useCallback(
    (dealId: string, log: Omit<CrmLog, 'id' | 'createdAt'>) => {
      setData((prev) => {
        const target = prev.deals.find((d) => d.id === dealId);
        const newLog: CrmLog = {
          ...log,
          id: createId('log'),
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          deals: prev.deals.map((d) =>
            d.id === dealId ? { ...d, logs: [newLog, ...d.logs] } : d
          ),
          activities: appendActivity(
            prev,
            'crm',
            `إضافة سجل تواصل لصفقة: ${target?.title || ''}`,
            `Added communication log to deal: ${target?.title || ''}`
          ),
        };
      });
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const deleteDeal = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.deals.find((d) => d.id === id);
        return {
          ...prev,
          deals: prev.deals.filter((d) => d.id !== id),
          activities: appendActivity(
            prev,
            'crm',
            `حذف صفقة: ${target?.title || ''}`,
            `Deleted deal: ${target?.title || ''}`
          ),
        };
      });
      addToast(translations[lang].toasts.deleted, 'info');
    },
    [addToast, lang]
  );

  // 7. Projects
  const addProject = useCallback(
    (project: Omit<ProjectItem, 'id' | 'tasks' | 'createdAt'>) => {
      setData((prev) => ({
        ...prev,
        projects: [
          { ...project, id: createId('prj'), tasks: [], createdAt: new Date().toISOString() },
          ...prev.projects,
        ],
        activities: appendActivity(
          prev,
          'projects',
          `إنشاء مشروع جديد: ${project.name}`,
          `Created project: ${project.name}`
        ),
      }));
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const updateProject = useCallback(
    (id: string, updates: Partial<ProjectItem>) => {
      setData((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        activities: appendActivity(
          prev,
          'projects',
          `تحديث مشروع: ${updates.name || ''}`,
          `Updated project: ${updates.name || ''}`
        ),
      }));
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const deleteProject = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.projects.find((p) => p.id === id);
        return {
          ...prev,
          projects: prev.projects.filter((p) => p.id !== id),
          activities: appendActivity(
            prev,
            'projects',
            `حذف مشروع: ${target?.name || ''}`,
            `Deleted project: ${target?.name || ''}`
          ),
        };
      });
      addToast(translations[lang].toasts.deleted, 'info');
    },
    [addToast, lang]
  );

  const addProjectTask = useCallback((projectId: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setData((prev) => {
      const target = prev.projects.find((p) => p.id === projectId);
      return {
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                tasks: [
                  ...p.tasks,
                  {
                    id: createId('tsk'),
                    title: trimmed,
                    completed: false,
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : p
        ),
        activities: appendActivity(
          prev,
          'projects',
          `إضافة مهمة "${trimmed}" في مشروع ${target?.name || ''}`,
          `Added task "${trimmed}" to project ${target?.name || ''}`
        ),
      };
    });
  }, []);

  const toggleProjectTask = useCallback((projectId: string, taskId: string) => {
    setData((prev) => {
      const targetProject = prev.projects.find((p) => p.id === projectId);
      const targetTask = targetProject?.tasks.find((tk) => tk.id === taskId);
      const nextCompleted = !targetTask?.completed;
      return {
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                tasks: p.tasks.map((tk) =>
                  tk.id === taskId ? { ...tk, completed: nextCompleted } : tk
                ),
              }
            : p
        ),
        activities: appendActivity(
          prev,
          'projects',
          `${nextCompleted ? 'إنجاز' : 'إعادة فتح'} المهمة: ${targetTask?.title || ''}`,
          `${nextCompleted ? 'Completed' : 'Reopened'} task: ${targetTask?.title || ''}`
        ),
      };
    });
  }, []);

  const deleteProjectTask = useCallback((projectId: string, taskId: string) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? { ...p, tasks: p.tasks.filter((tk) => tk.id !== taskId) }
          : p
      ),
    }));
  }, []);

  // 8. Spreadsheet
  const addSheet = useCallback(
    (name: string): SpreadsheetSheet => {
      const sheet: SpreadsheetSheet = {
        id: createId('sht'),
        name: name.trim() || (lang === 'ar' ? 'ورقة جديدة' : 'New Sheet'),
        rowCount: 10,
        colCount: 6,
        cells: {},
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        spreadsheets: [...prev.spreadsheets, sheet],
        activities: appendActivity(
          prev,
          'spreadsheet',
          `إنشاء ورقة بيانات: ${sheet.name}`,
          `Created spreadsheet: ${sheet.name}`
        ),
      }));
      addToast(translations[lang].toasts.saved, 'success');
      return sheet;
    },
    [addToast, lang]
  );

  const updateSheetCell = useCallback((sheetId: string, cell: string, value: string) => {
    setData((prev) => ({
      ...prev,
      spreadsheets: prev.spreadsheets.map((s) => {
        if (s.id !== sheetId) return s;
        const nextCells = { ...s.cells };
        if (value === '') {
          delete nextCells[cell];
        } else {
          nextCells[cell] = value;
        }
        return { ...s, cells: nextCells };
      }),
    }));
  }, []);

  const addSheetRow = useCallback((sheetId: string) => {
    setData((prev) => ({
      ...prev,
      spreadsheets: prev.spreadsheets.map((s) =>
        s.id === sheetId ? { ...s, rowCount: s.rowCount + 1 } : s
      ),
    }));
  }, []);

  const renameSheet = useCallback((sheetId: string, name: string) => {
    setData((prev) => ({
      ...prev,
      spreadsheets: prev.spreadsheets.map((s) =>
        s.id === sheetId ? { ...s, name: name.trim() || s.name } : s
      ),
    }));
  }, []);

  const deleteSheet = useCallback(
    (sheetId: string) => {
      setData((prev) => {
        const target = prev.spreadsheets.find((s) => s.id === sheetId);
        return {
          ...prev,
          spreadsheets: prev.spreadsheets.filter((s) => s.id !== sheetId),
          activities: appendActivity(
            prev,
            'spreadsheet',
            `حذف ورقة بيانات: ${target?.name || ''}`,
            `Deleted spreadsheet: ${target?.name || ''}`
          ),
        };
      });
      addToast(translations[lang].toasts.deleted, 'info');
    },
    [addToast, lang]
  );

  // 9. Knowledge
  const addArticle = useCallback(
    (article: Omit<KnowledgeArticle, 'id' | 'author' | 'createdAt' | 'updatedAt'>) => {
      setData((prev) => {
        const now = new Date().toISOString();
        return {
          ...prev,
          knowledge: [
            {
              ...article,
              id: createId('knw'),
              author: prev.user.fullName,
              createdAt: now,
              updatedAt: now,
            },
            ...prev.knowledge,
          ],
          activities: appendActivity(
            prev,
            'knowledge',
            `نشر مقال جديد: ${article.title}`,
            `Published article: ${article.title}`
          ),
        };
      });
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const updateArticle = useCallback(
    (id: string, updates: Partial<KnowledgeArticle>) => {
      setData((prev) => ({
        ...prev,
        knowledge: prev.knowledge.map((k) =>
          k.id === id ? { ...k, ...updates, updatedAt: new Date().toISOString() } : k
        ),
        activities: appendActivity(
          prev,
          'knowledge',
          `تحديث مقال: ${updates.title || ''}`,
          `Updated article: ${updates.title || ''}`
        ),
      }));
      addToast(translations[lang].toasts.saved, 'success');
    },
    [addToast, lang]
  );

  const deleteArticle = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.knowledge.find((k) => k.id === id);
        return {
          ...prev,
          knowledge: prev.knowledge.filter((k) => k.id !== id),
          activities: appendActivity(
            prev,
            'knowledge',
            `حذف مقال: ${target?.title || ''}`,
            `Deleted article: ${target?.title || ''}`
          ),
        };
      });
      addToast(translations[lang].toasts.deleted, 'info');
    },
    [addToast, lang]
  );

  const serviceCounts = useMemo(
    () => ({
      accounting: data.accounting.length,
      documents: data.documents.length,
      approvals: data.approvals.length,
      sign: data.signatures.length,
      contacts: data.contacts.length,
      crm: data.deals.length,
      projects: data.projects.length,
      spreadsheet: data.spreadsheets.length,
      knowledge: data.knowledge.length,
    }),
    [data]
  );

  const totalRecordsCount = useMemo(
    () => Object.values(serviceCounts).reduce((sum, count) => sum + count, 0),
    [serviceCounts]
  );

  const value: WorkspaceContextValue = {
    data,
    lang,
    t,
    activePage,
    setActivePage,
    toggleLanguage,
    setLanguage,
    toasts,
    addToast,
    dismissToast,
    loadSandboxData,
    clearAllData,
    markAllNotificationsRead,
    markNotificationRead,
    signOut,
    signInLocal,
    updateProfile,
    updateSettings,
    addMember,
    updateMemberRole,
    removeMember,
    addAccountingEntry,
    markInvoicePaid,
    deleteAccountingEntry,
    addDocument,
    updateDocument,
    toggleDocumentShared,
    deleteDocument,
    addApproval,
    decideApproval,
    deleteApproval,
    addSignatureRequest,
    applySignature,
    deleteSignatureRequest,
    addContact,
    updateContact,
    deleteContact,
    addDeal,
    updateDeal,
    changeDealStage,
    addDealLog,
    deleteDeal,
    addProject,
    updateProject,
    deleteProject,
    addProjectTask,
    toggleProjectTask,
    deleteProjectTask,
    addSheet,
    updateSheetCell,
    addSheetRow,
    renameSheet,
    deleteSheet,
    addArticle,
    updateArticle,
    deleteArticle,
    serviceCounts,
    totalRecordsCount,
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
};

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
