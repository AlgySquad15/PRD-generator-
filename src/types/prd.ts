export type Language = 'id' | 'en';
export type ThemeMode = 'dark' | 'light';

export type NavSection =
  | 'dashboard'
  | 'create'
  | 'library'
  | 'editor'
  | 'assistant'
  | 'templates'
  | 'settings';

export type PlatformType = 'Web' | 'Mobile' | 'Desktop' | 'SaaS' | 'API';

export type ProjectComplexity = 'MVP / Simple' | 'Medium' | 'Enterprise / Complex';

export type AITransformAction =
  | 'improve'
  | 'expand'
  | 'simplify'
  | 'analyze'
  | 'missing'
  | 'user_stories'
  | 'database_schema'
  | 'api_docs'
  | 'dev_tasks'
  | 'tech_specs';

export interface PRDInput {
  productName: string;
  productDescription: string;
  productCategory: string;
  targetAudience: string;
  businessProblem: string;
  productObjectives: string;
  coreFeatures: string;
  platforms: PlatformType[];
  preferredTechStack: string;
  businessModel: string;
  projectComplexity: ProjectComplexity;
  developmentBudget: string;
  additionalRequirements: string;
}

export interface PRDSection {
  number: number;
  key: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface PRDVersion {
  id: string;
  label: string;
  createdAt: string;
  sections: PRDSection[];
}

export interface PRDDocument {
  id: string;
  title: string;
  language: Language;
  input: PRDInput;
  sections: PRDSection[];
  missingInformation: string[];
  assumptions: string[];
  versions: PRDVersion[];
  googleDocId?: string;
  googleDocUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PRDTemplate {
  id: string;
  name: string;
  category: string;
  summaryId: string;
  summaryEn: string;
  highlightsId: string[];
  highlightsEn: string[];
  input: PRDInput;
}

export interface GenerationHistoryItem {
  id: string;
  prdId: string;
  productName: string;
  category: string;
  action: string;
  language: Language;
  status: 'completed' | 'partial' | 'failed';
  createdAt: string;
}

export interface PushNotificationItem {
  id: string;
  title: string;
  body: string;
  type: 'success' | 'info' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  body?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

export interface AppSettings {
  theme: ThemeMode;
  language: Language;
  pushNotificationsEnabled: boolean;
  toastAlertsEnabled: boolean;
  autosaveEnabled: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}
