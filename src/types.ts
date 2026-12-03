export type Language = 'ar' | 'en';

export type CurrencyCode = 'SAR' | 'QAR' | 'AED' | 'USD' | 'EUR';

export type UserRole = 'Admin' | 'Manager' | 'Member' | 'Viewer';

export type PageId =
  | 'dashboard'
  | 'accounting'
  | 'documents'
  | 'approvals'
  | 'sign'
  | 'contacts'
  | 'crm'
  | 'projects'
  | 'spreadsheet'
  | 'knowledge'
  | 'settings'
  | 'profile';

export interface UserProfile {
  fullName: string;
  email: string;
  role: UserRole;
  jobTitle: string;
  department: string;
}

export interface WorkspaceMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  addedAt: string;
}

export interface WorkspaceSettings {
  orgNameAr: string;
  orgNameEn: string;
  currency: CurrencyCode;
  language: Language;
}

// 1. Accounting
export type AccountingEntryType = 'income' | 'expense' | 'invoice';
export type InvoiceStatus = 'paid' | 'unpaid';

export interface AccountingEntry {
  id: string;
  type: AccountingEntryType;
  title: string;
  party: string;
  category: string;
  amount: number;
  date: string;
  status: InvoiceStatus;
  notes?: string;
  createdAt: string;
}

// 2. Documents
export interface DocumentItem {
  id: string;
  title: string;
  folder: string;
  kind: 'text' | 'file';
  content: string;
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  shared: boolean;
  updatedAt: string;
  createdAt: string;
}

// 3. Approvals
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface ApprovalRequest {
  id: string;
  title: string;
  category: string;
  amount?: number;
  approver: string;
  requester: string;
  description: string;
  status: ApprovalStatus;
  decidedAt?: string;
  createdAt: string;
}

// 4. Sign
export type SignatureStatus = 'pending' | 'signed';

export interface SignatureRequest {
  id: string;
  documentTitle: string;
  signerName: string;
  signerEmail: string;
  dueDate: string;
  verificationCode: string;
  status: SignatureStatus;
  signatureDataUrl?: string;
  signedAt?: string;
  createdAt: string;
}

// 5. Contacts
export type ContactType = 'person' | 'company';

export interface ContactItem {
  id: string;
  type: ContactType;
  name: string;
  company: string;
  email: string;
  phone: string;
  category: string;
  notes?: string;
  createdAt: string;
}

// 6. CRM
export type CrmStage = 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'won';

export interface CrmLog {
  id: string;
  type: 'call' | 'meeting' | 'note';
  summary: string;
  createdAt: string;
}

export interface CrmDeal {
  id: string;
  title: string;
  client: string;
  value: number;
  stage: CrmStage;
  owner: string;
  expectedClose?: string;
  logs: CrmLog[];
  createdAt: string;
}

// 7. Projects
export interface ProjectTask {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  dueDate: string;
  description: string;
  tasks: ProjectTask[];
  createdAt: string;
}

// 8. Spreadsheet
export interface SpreadsheetSheet {
  id: string;
  name: string;
  rowCount: number;
  colCount: number;
  cells: Record<string, string>; // key like "A1", "B2"
  createdAt: string;
}

// 9. Knowledge
export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  author: string;
  updatedAt: string;
  createdAt: string;
}

// Activity & Notifications
export interface ActivityItem {
  id: string;
  module: PageId;
  actionAr: string;
  actionEn: string;
  actor: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  module: PageId;
  titleAr: string;
  titleEn: string;
  messageAr: string;
  messageEn: string;
  read: boolean;
  timestamp: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error';
  message: string;
}

export interface WorkspaceData {
  settings: WorkspaceSettings;
  user: UserProfile;
  isAuthenticated: boolean;
  members: WorkspaceMember[];
  accounting: AccountingEntry[];
  documents: DocumentItem[];
  approvals: ApprovalRequest[];
  signatures: SignatureRequest[];
  contacts: ContactItem[];
  deals: CrmDeal[];
  projects: ProjectItem[];
  spreadsheets: SpreadsheetSheet[];
  knowledge: KnowledgeArticle[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
}
