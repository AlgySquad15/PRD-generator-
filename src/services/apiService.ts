import { AITransformAction, ChatMessage, Language, PRDInput } from '../types/prd';

export interface GenerateBatchResponse {
  batchNumber: number;
  sections: Array<{
    number: number;
    title: string;
    content: string;
  }>;
  missingInformation: string[];
  assumptions: string[];
}

async function postJSON<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const apiService = {
  autofillPRDForm(params: {
    idea: string;
    currentInput?: PRDInput;
    language: Language;
  }): Promise<{ input: PRDInput }> {
    return postJSON<{ input: PRDInput }>('/api/prd/autofill', params);
  },

  generatePRDBatch(
    input: PRDInput,
    batchNumber: 1 | 2 | 3,
    language: Language
  ): Promise<GenerateBatchResponse> {
    return postJSON<GenerateBatchResponse>('/api/prd/generate-batch', {
      input,
      batchNumber,
      language,
    });
  },

  regenerateSection(params: {
    input: PRDInput;
    sectionNumber: number;
    sectionTitle: string;
    currentContent: string;
    instruction?: string;
    language: Language;
  }): Promise<{ sectionNumber: number; content: string }> {
    return postJSON('/api/prd/regenerate-section', params);
  },

  transformPRD(params: {
    action: AITransformAction;
    input: PRDInput;
    content?: string;
    notes?: string;
    language: Language;
  }): Promise<{ action: AITransformAction; result: string }> {
    return postJSON('/api/prd/transform', params);
  },

  sendChatMessage(params: {
    message: string;
    history: ChatMessage[];
    prdContext?: string;
    language: Language;
  }): Promise<{ reply: string }> {
    return postJSON('/api/ai/chat', params);
  },
};
