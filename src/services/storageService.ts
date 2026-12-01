import {
  AppSettings,
  GenerationHistoryItem,
  PRDDocument,
  PRDInput,
  PushNotificationItem,
} from '../types/prd';

const STORAGE_KEYS = {
  PRDS: 'harrisdev_prd_library_v1',
  DRAFT_INPUT: 'harrisdev_prd_draft_input_v1',
  HISTORY: 'harrisdev_prd_history_v1',
  SETTINGS: 'harrisdev_prd_settings_v1',
  NOTIFICATIONS: 'harrisdev_prd_notifications_v1',
  ACTIVE_PRD_ID: 'harrisdev_active_prd_id_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  language: 'id',
  pushNotificationsEnabled: true,
  toastAlertsEnabled: true,
  autosaveEnabled: true,
};

export const EMPTY_PRD_INPUT: PRDInput = {
  productName: '',
  productDescription: '',
  productCategory: 'SaaS Application',
  targetAudience: '',
  businessProblem: '',
  productObjectives: '',
  coreFeatures: '',
  platforms: ['Web'],
  preferredTechStack: '',
  businessModel: '',
  projectComplexity: 'Medium',
  developmentBudget: '',
  additionalRequirements: '',
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const storageService = {
  loadPRDs(): PRDDocument[] {
    return safeParse<PRDDocument[]>(localStorage.getItem(STORAGE_KEYS.PRDS), []);
  },

  savePRDs(prds: PRDDocument[]): void {
    localStorage.setItem(STORAGE_KEYS.PRDS, JSON.stringify(prds));
  },

  loadDraftInput(): PRDInput {
    return {
      ...EMPTY_PRD_INPUT,
      ...safeParse<Partial<PRDInput>>(localStorage.getItem(STORAGE_KEYS.DRAFT_INPUT), {}),
    };
  },

  saveDraftInput(input: PRDInput): void {
    localStorage.setItem(STORAGE_KEYS.DRAFT_INPUT, JSON.stringify(input));
  },

  loadHistory(): GenerationHistoryItem[] {
    return safeParse<GenerationHistoryItem[]>(localStorage.getItem(STORAGE_KEYS.HISTORY), []);
  },

  saveHistory(items: GenerationHistoryItem[]): void {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(items.slice(0, 50)));
  },

  loadSettings(): AppSettings {
    return {
      ...DEFAULT_SETTINGS,
      ...safeParse<Partial<AppSettings>>(localStorage.getItem(STORAGE_KEYS.SETTINGS), {}),
    };
  },

  saveSettings(settings: AppSettings): void {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  loadNotifications(): PushNotificationItem[] {
    return safeParse<PushNotificationItem[]>(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS), []);
  },

  saveNotifications(items: PushNotificationItem[]): void {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(items.slice(0, 40)));
  },

  loadActivePrdId(): string | null {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_PRD_ID);
  },

  saveActivePrdId(id: string | null): void {
    if (id) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PRD_ID, id);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_PRD_ID);
    }
  },

  clearAllData(): void {
    localStorage.removeItem(STORAGE_KEYS.PRDS);
    localStorage.removeItem(STORAGE_KEYS.DRAFT_INPUT);
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_PRD_ID);
  },
};
