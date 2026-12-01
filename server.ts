import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeString(value: unknown, maxLength = 8000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function sanitizeStringArray(value: unknown, maxItems = 20, maxItemLen = 200): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

interface SanitizedPRDInput {
  productName: string;
  productDescription: string;
  productCategory: string;
  targetAudience: string;
  businessProblem: string;
  productObjectives: string;
  coreFeatures: string;
  platforms: string[];
  preferredTechStack: string;
  businessModel: string;
  projectComplexity: string;
  developmentBudget: string;
  additionalRequirements: string;
}

function sanitizePRDInput(raw: unknown): SanitizedPRDInput {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    productName: sanitizeString(obj.productName, 200),
    productDescription: sanitizeString(obj.productDescription, 5000),
    productCategory: sanitizeString(obj.productCategory, 150),
    targetAudience: sanitizeString(obj.targetAudience, 1500),
    businessProblem: sanitizeString(obj.businessProblem, 3000),
    productObjectives: sanitizeString(obj.productObjectives, 3000),
    coreFeatures: sanitizeString(obj.coreFeatures, 4000),
    platforms: sanitizeStringArray(obj.platforms, 10, 80),
    preferredTechStack: sanitizeString(obj.preferredTechStack, 1000),
    businessModel: sanitizeString(obj.businessModel, 500),
    projectComplexity: sanitizeString(obj.projectComplexity, 100),
    developmentBudget: sanitizeString(obj.developmentBudget, 200),
    additionalRequirements: sanitizeString(obj.additionalRequirements, 3000),
  };
}

function formatPRDContext(input: SanitizedPRDInput): string {
  return [
    `Product Name: ${input.productName || 'Not specified'}`,
    `Category: ${input.productCategory || 'Not specified'}`,
    `Description: ${input.productDescription || 'Not specified'}`,
    `Target Audience: ${input.targetAudience || 'Not specified'}`,
    `Business Problem: ${input.businessProblem || 'Not specified'}`,
    `Product Objectives: ${input.productObjectives || 'Not specified'}`,
    `Core Features: ${input.coreFeatures || 'Not specified'}`,
    `Platforms: ${input.platforms.length > 0 ? input.platforms.join(', ') : 'Not specified'}`,
    `Preferred Technology Stack: ${input.preferredTechStack || 'Open to best recommendation'}`,
    `Business Model: ${input.businessModel || 'Not specified'}`,
    `Project Complexity: ${input.projectComplexity || 'Medium'}`,
    `Development Budget: ${input.developmentBudget || 'Optional / Not specified'}`,
    `Additional Requirements: ${input.additionalRequirements || 'None'}`,
  ].join('\n');
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2, baseDelayMs = 900): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('429') ||
        msg.includes('503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('ETIMEDOUT') ||
        msg.includes('ECONNRESET');
      if (!isTransient || attempt === retries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, baseDelayMs * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

function handleAIError(res: Response, error: unknown, language: 'id' | 'en') {
  const rawMessage = error instanceof Error ? error.message : String(error);
  console.error('[AI Route Error]:', rawMessage);

  if (rawMessage === 'GEMINI_API_KEY_MISSING' || rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED')) {
    return res.status(401).json({
      error:
        language === 'id'
          ? 'Konfigurasi Gemini API Key tidak ditemukan atau tidak valid di server. Periksa panel Settings > Secrets pada AI Studio.'
          : 'Gemini API key is missing or invalid on the server. Please check Settings > Secrets in AI Studio.',
      code: 'API_KEY_ERROR',
    });
  }

  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return res.status(429).json({
      error:
        language === 'id'
          ? 'Batas kuota permintaan Gemini API tercapai sementara. Silakan coba lagi beberapa saat lagi.'
          : 'Gemini API rate limit reached temporarily. Please retry in a few moments.',
      code: 'RATE_LIMITED',
    });
  }

  if (rawMessage.includes('NOT_FOUND') || rawMessage.includes('404')) {
    return res.status(404).json({
      error:
        language === 'id'
          ? 'Model Gemini yang dikonfigurasi tidak tersedia. Silakan hubungi pengelola aplikasi.'
          : 'Configured Gemini model was not found.',
      code: 'MODEL_NOT_FOUND',
    });
  }

  return res.status(500).json({
    error:
      language === 'id'
        ? 'Terjadi kesalahan saat memproses permintaan AI. Silakan coba kembali.'
        : 'An error occurred while processing the AI request. Please try again.',
    code: 'AI_GENERATION_FAILED',
  });
}

const BATCH_SPECS: Record<number, { numbers: number[]; titlesEn: string[]; titlesId: string[]; focus: string }> = {
  1: {
    numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    titlesEn: [
      'Executive Summary',
      'Product Overview',
      'Problem Statement',
      'Product Vision and Goals',
      'Target Audience and User Personas',
      'User Journey',
      'Functional Requirements',
      'Non-Functional Requirements',
      'Feature Specifications',
    ],
    titlesId: [
      'Ringkasan Eksekutif',
      'Gambaran Umum Produk',
      'Pernyataan Masalah',
      'Visi dan Tujuan Produk',
      'Target Audiens dan Persona Pengguna',
      'Alur Perjalanan Pengguna (User Journey)',
      'Kebutuhan Fungsional',
      'Kebutuhan Non-Fungsional',
      'Spesifikasi Fitur',
    ],
    focus:
      'Product strategy, problem framing, personas, step-by-step user journeys, measurable FRs (with IDs like FR-01), testable NFRs (latency, availability, scalability targets), and detailed feature specs clearly distinguishing MVP vs Future Enhancements.',
  },
  2: {
    numbers: [10, 11, 12, 13, 14, 15, 16, 17],
    titlesEn: [
      'User Stories',
      'Use Cases',
      'Acceptance Criteria',
      'UI/UX Requirements',
      'System Architecture',
      'Technology Stack Recommendations',
      'Database Schema',
      'API Specifications',
    ],
    titlesId: [
      'User Stories',
      'Use Cases',
      'Kriteria Penerimaan (Acceptance Criteria)',
      'Kebutuhan UI/UX',
      'Arsitektur Sistem',
      'Rekomendasi Tech Stack',
      'Skema Database',
      'Spesifikasi API',
    ],
    focus:
      'Agile User Stories (As a/I want/So that), structured Use Cases (actors, preconditions, main/alt flows), Given/When/Then Acceptance Criteria, UI/UX requirements, System Architecture diagram/description in text, justified Tech Stack, SQL/Entity Database Schema with fields/types/relations, and RESTful API endpoint specifications with payloads.',
  },
  3: {
    numbers: [18, 19, 20, 21, 22, 23, 24, 25],
    titlesEn: [
      'Security Requirements',
      'Integration Requirements',
      'MVP Scope',
      'Development Roadmap',
      'Testing Strategy',
      'Deployment Strategy',
      'Risks and Mitigation',
      'Success Metrics and KPIs',
    ],
    titlesId: [
      'Kebutuhan Keamanan',
      'Kebutuhan Integrasi',
      'Ruang Lingkup MVP',
      'Roadmap Pengembangan',
      'Strategi Pengujian (Testing)',
      'Strategi Deployment',
      'Risiko dan Mitigasi',
      'Metrik Keberhasilan dan KPI',
    ],
    focus:
      'Auth/RBAC/encryption/OWASP security, third-party integrations, strict MVP vs Phase 2 scope, phased Development Roadmap with milestones, Unit/Integration/E2E testing strategy, CI/CD & cloud deployment strategy, technical/business risk matrix with mitigations, and quantifiable Success Metrics & KPIs with target numbers.',
  },
};

const app = express();
app.use(express.json({ limit: '2mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, service: 'HARRISDEV PRD GENERATOR' });
});

// AI Auto-Fill all 13 PRD Form Fields from a brief idea or partial input
app.post('/api/prd/autofill', async (req: Request, res: Response) => {
  const language: 'id' | 'en' = req.body?.language === 'en' ? 'en' : 'id';
  const idea = sanitizeString(req.body?.idea, 4000);
  const partialInput = sanitizePRDInput(req.body?.currentInput);

  const seedText =
    idea ||
    [partialInput.productName, partialInput.productDescription, partialInput.productCategory]
      .filter(Boolean)
      .join(' — ');

  if (!seedText) {
    return res.status(400).json({
      error:
        language === 'id'
          ? 'Masukkan ide singkat produk atau nama produk terlebih dahulu untuk isi formulir otomatis.'
          : 'Please enter a short product idea or product name first to auto-fill the form.',
    });
  }

  const targetLangInstruction =
    language === 'id'
      ? 'Write all descriptive text fields in clear, professional Indonesian (Bahasa Indonesia).'
      : 'Write all descriptive text fields in crisp, professional English.';

  const systemInstruction = `You are a Principal Product Manager and SaaS Architect at HARRISDEV.
${targetLangInstruction}
Your job is to expand a brief product idea into a complete, realistic, coherent set of PRD form inputs ready for engineering PRD generation.
Rules:
1. Keep any concrete details already provided by the user and expand missing details logically without inventing unverified legal/contractual commitments.
2. For platforms, ONLY pick from: ["Web", "Mobile", "Desktop", "SaaS", "API"].
3. For projectComplexity, ONLY pick one of: "MVP / Simple", "Medium", or "Enterprise / Complex".
4. Keep every field concise, concrete, and developer-oriented.`;

  const prompt = `Brief Product Idea / Context:
${seedText}

Existing Partial Fields (preserve or refine if helpful):
${formatPRDContext(partialInput)}

Auto-fill all 13 structured PRD form fields.`;

  try {
    const ai = getAIClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              productName: { type: Type.STRING },
              productCategory: { type: Type.STRING },
              productDescription: { type: Type.STRING },
              targetAudience: { type: Type.STRING },
              businessProblem: { type: Type.STRING },
              productObjectives: { type: Type.STRING },
              coreFeatures: { type: Type.STRING },
              platforms: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              preferredTechStack: { type: Type.STRING },
              businessModel: { type: Type.STRING },
              projectComplexity: { type: Type.STRING },
              developmentBudget: { type: Type.STRING },
              additionalRequirements: { type: Type.STRING },
            },
            required: [
              'productName',
              'productCategory',
              'productDescription',
              'targetAudience',
              'businessProblem',
              'productObjectives',
              'coreFeatures',
              'platforms',
              'preferredTechStack',
              'businessModel',
              'projectComplexity',
            ],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? '{}').trim()) as Record<string, unknown>;
    const allowedPlatforms = new Set(['Web', 'Mobile', 'Desktop', 'SaaS', 'API']);
    const rawPlatforms = sanitizeStringArray(parsed.platforms, 5, 30).filter((p) =>
      allowedPlatforms.has(p)
    );
    const allowedComplexities = new Set(['MVP / Simple', 'Medium', 'Enterprise / Complex']);
    const rawComplexity = sanitizeString(parsed.projectComplexity, 50);

    return res.json({
      input: {
        productName: sanitizeString(parsed.productName, 200) || partialInput.productName,
        productCategory: sanitizeString(parsed.productCategory, 150) || 'SaaS Application',
        productDescription: sanitizeString(parsed.productDescription, 4000),
        targetAudience: sanitizeString(parsed.targetAudience, 1500),
        businessProblem: sanitizeString(parsed.businessProblem, 3000),
        productObjectives: sanitizeString(parsed.productObjectives, 3000),
        coreFeatures: sanitizeString(parsed.coreFeatures, 4000),
        platforms: rawPlatforms.length > 0 ? rawPlatforms : ['Web', 'SaaS'],
        preferredTechStack: sanitizeString(parsed.preferredTechStack, 1000),
        businessModel: sanitizeString(parsed.businessModel, 500),
        projectComplexity: allowedComplexities.has(rawComplexity) ? rawComplexity : 'Medium',
        developmentBudget: sanitizeString(parsed.developmentBudget, 200),
        additionalRequirements: sanitizeString(parsed.additionalRequirements, 3000),
      },
    });
  } catch (error) {
    return handleAIError(res, error, language);
  }
});

// Generate PRD in structured batches (1, 2, or 3)
app.post('/api/prd/generate-batch', async (req: Request, res: Response) => {
  const language: 'id' | 'en' = req.body?.language === 'en' ? 'en' : 'id';
  const batchNumber = Number(req.body?.batchNumber);
  if (![1, 2, 3].includes(batchNumber)) {
    return res.status(400).json({ error: 'Invalid batchNumber. Must be 1, 2, or 3.' });
  }

  const input = sanitizePRDInput(req.body?.input);
  if (!input.productName || !input.productDescription) {
    return res.status(400).json({
      error:
        language === 'id'
          ? 'Nama Produk dan Deskripsi Produk wajib diisi.'
          : 'Product Name and Product Description are required.',
    });
  }

  const spec = BATCH_SPECS[batchNumber];
  const targetLangInstruction =
    language === 'id'
      ? 'Write ALL generated content, headings, tables, and explanations in clear, professional Indonesian (Bahasa Indonesia) using standard software engineering terminology.'
      : 'Write ALL generated content, headings, tables, and explanations in crisp, professional English.';

  const sectionListPrompt = spec.numbers
    .map((num, idx) => `${num}. ${language === 'id' ? spec.titlesId[idx] : spec.titlesEn[idx]}`)
    .join('\n');

  const systemInstruction = `You are a Principal Product Manager, Staff Software Architect, and AI Systems Engineer at HARRISDEV.
Your task is to author deep, developer-ready, non-generic Product Requirements Document (PRD) sections.
Strict Rules:
1. ${targetLangInstruction}
2. Avoid generic filler or repetitive boilerplate. Ground every requirement, table, schema, endpoint, and metric directly in the user's product context.
3. Never invent confirmed business decisions (such as exact contracted pricing or unverified legal claims). Whenever information is missing from user input, make reasonable engineering/product assumptions and explicitly label them with "[Asumsi]" (if Indonesian) or "[Assumption]" (if English).
4. Clearly distinguish MVP features from Future Enhancements (Phase 2+).
5. Ensure functional and non-functional requirements are measurable, specific, and testable (include IDs like FR-001, NFR-001, AC-001).
6. Format each section's content in clean Markdown (subheadings ###, bullet lists, numbered steps, Markdown tables, and fenced code blocks for SQL/JSON schemas where appropriate). Do NOT repeat the top-level section number/title at the very start of the section's markdown content because the UI renders the numbered heading separately.`;

  const userPrompt = `Generate Batch ${batchNumber} of 3 for the following product specification:

${formatPRDContext(input)}

Focus for this batch: ${spec.focus}

Required sections to generate (return in exact order):
${sectionListPrompt}
${
  batchNumber === 1
    ? '\nAlso identify critical missing information from the user brief (missingInformation) and key engineering/product assumptions made (assumptions).'
    : ''
}`;

  try {
    const ai = getAIClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: userPrompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sections: {
                type: Type.ARRAY,
                description: 'Array of generated PRD sections for this batch in exact numerical order.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    number: { type: Type.INTEGER, description: 'Section number (e.g. 1..25)' },
                    title: { type: Type.STRING, description: 'Section title' },
                    content: {
                      type: Type.STRING,
                      description: 'Detailed, structured Markdown content for this section.',
                    },
                  },
                  required: ['number', 'title', 'content'],
                },
              },
              missingInformation: {
                type: Type.ARRAY,
                description: 'Gaps or missing details identified in the user input.',
                items: { type: Type.STRING },
              },
              assumptions: {
                type: Type.ARRAY,
                description: 'Explicit reasonable assumptions made due to missing input.',
                items: { type: Type.STRING },
              },
            },
            required: ['sections'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return res.json({
      batchNumber,
      sections: Array.isArray(parsed.sections) ? parsed.sections : [],
      missingInformation: Array.isArray(parsed.missingInformation) ? parsed.missingInformation : [],
      assumptions: Array.isArray(parsed.assumptions) ? parsed.assumptions : [],
    });
  } catch (error) {
    return handleAIError(res, error, language);
  }
});

// Regenerate a single PRD section
app.post('/api/prd/regenerate-section', async (req: Request, res: Response) => {
  const language: 'id' | 'en' = req.body?.language === 'en' ? 'en' : 'id';
  const sectionNumber = Number(req.body?.sectionNumber);
  const sectionTitle = sanitizeString(req.body?.sectionTitle, 200);
  const currentContent = sanitizeString(req.body?.currentContent, 12000);
  const customInstruction = sanitizeString(req.body?.instruction, 2000);
  const input = sanitizePRDInput(req.body?.input);

  if (!sectionNumber || sectionNumber < 1 || sectionNumber > 25 || !sectionTitle) {
    return res.status(400).json({ error: 'Invalid sectionNumber or sectionTitle.' });
  }

  const targetLangInstruction =
    language === 'id'
      ? 'Respond in clear, professional Indonesian (Bahasa Indonesia).'
      : 'Respond in clear, professional English.';

  const systemInstruction = `You are a Principal Product Manager & Staff Software Architect at HARRISDEV.
${targetLangInstruction}
Regenerate ONLY the requested PRD section in rich, structured Markdown (### subheadings, bullet lists, tables, code blocks if relevant).
Label any unconfirmed assumptions with ${language === 'id' ? '[Asumsi]' : '[Assumption]'}.
Do NOT include the main section number/title header at the top; start directly with the section body.`;

  const prompt = `Product Context:
${formatPRDContext(input)}

Target Section: #${sectionNumber} - ${sectionTitle}
${currentContent ? `\nPrevious Draft Content:\n${currentContent}\n` : ''}
${customInstruction ? `\nUser Refinement Instruction:\n${customInstruction}\n` : '\nImprove depth, specificity, testability, and developer-readiness compared to a generic draft.'}`;

  try {
    const ai = getAIClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    return res.json({
      sectionNumber,
      content: (response.text ?? '').trim(),
    });
  } catch (error) {
    return handleAIError(res, error, language);
  }
});

// AI Transform & Specialized Engineering Generators
app.post('/api/prd/transform', async (req: Request, res: Response) => {
  const language: 'id' | 'en' = req.body?.language === 'en' ? 'en' : 'id';
  const action = sanitizeString(req.body?.action, 60);
  const targetContent = sanitizeString(req.body?.content, 24000);
  const customNotes = sanitizeString(req.body?.notes, 2000);
  const input = sanitizePRDInput(req.body?.input);

  const validActions = new Set([
    'improve',
    'expand',
    'simplify',
    'analyze',
    'missing',
    'user_stories',
    'database_schema',
    'api_docs',
    'dev_tasks',
    'tech_specs',
  ]);

  if (!validActions.has(action)) {
    return res.status(400).json({ error: 'Invalid AI transform action.' });
  }

  const langPrompt =
    language === 'id'
      ? 'Output MUST be written in professional Indonesian (Bahasa Indonesia).'
      : 'Output MUST be written in professional English.';

  const actionDirectives: Record<string, string> = {
    improve:
      'Improve clarity, precision, measurability, and structure of the provided PRD content. Eliminate vague phrases, add concrete acceptance metrics, and preserve technical accuracy.',
    expand:
      'Expand the provided requirements in depth: add edge cases, validation rules, error handling states, granular sub-requirements, and clear MVP vs Phase 2 tags.',
    simplify:
      'Rewrite the provided technical content into clear, accessible language for non-technical executives and stakeholders while preserving all core facts and scope.',
    analyze:
      'Conduct a rigorous Product Idea Analysis: Value Proposition Strength, Target Market Fit, Competitive Differentiation, Technical Feasibility, Monetization Viability, Critical Risks, and Actionable Next Steps.',
    missing:
      'Audit the product idea/PRD and list all Missing Requirements, overlooked edge cases, non-functional gaps (scalability, observability, accessibility, compliance), and unresolved business questions.',
    user_stories:
      'Generate a comprehensive set of Agile User Stories organized by Epic, including Story ID, Role/Persona, Goal, Value, Priority (MoSCoW), Story Points estimate, and Given/When/Then Acceptance Criteria.',
    database_schema:
      'Design a production-ready Database Schema: Entity list, relationships (1:N, M:N), PostgreSQL-compatible SQL DDL (CREATE TABLE with PK, FK, indexes, constraints), and indexing rationale.',
    api_docs:
      'Generate complete REST API Documentation: Authentication scheme, Base URL conventions, Endpoints table, detailed Request/Response JSON examples, HTTP status codes, and standard error payload format.',
    dev_tasks:
      'Break down the product into an actionable Engineering Development Task Breakdown organized by Sprint/Phase (Backend, Frontend, Database, QA, DevOps), with task IDs, dependencies, and effort estimates.',
    tech_specs:
      'Author a comprehensive Technical Specification Document: High-level architecture, component boundaries, data flow, state management, caching, background jobs, observability, and scaling plan.',
  };

  const prompt = `Product Context:
${formatPRDContext(input)}

${targetContent ? `Reference PRD Content:\n${targetContent}\n` : ''}
${customNotes ? `Additional User Focus:\n${customNotes}\n` : ''}

Task: ${actionDirectives[action]}`;

  try {
    const ai = getAIClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: `You are a Principal Product Architect and Senior Full-Stack Engineer at HARRISDEV. ${langPrompt} Format your response cleanly in Markdown with structured headings, tables, and code blocks where helpful. Never invent confirmed business commitments; label assumptions explicitly.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        },
      })
    );

    return res.json({
      action,
      result: (response.text ?? '').trim(),
    });
  } catch (error) {
    return handleAIError(res, error, language);
  }
});

// AI Assistant Conversational Endpoint
app.post('/api/ai/chat', async (req: Request, res: Response) => {
  const language: 'id' | 'en' = req.body?.language === 'en' ? 'en' : 'id';
  const message = sanitizeString(req.body?.message, 6000);
  const prdContext = sanitizeString(req.body?.prdContext, 15000);
  const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];

  if (!message) {
    return res.status(400).json({
      error: language === 'id' ? 'Pesan tidak boleh kosong.' : 'Message cannot be empty.',
    });
  }

  const historyLines = rawHistory
    .slice(-10)
    .map((h: unknown) => {
      const item = (h && typeof h === 'object' ? h : {}) as Record<string, unknown>;
      const role = item.role === 'assistant' ? 'Assistant' : 'User';
      const content = sanitizeString(item.content, 2500);
      return content ? `${role}: ${content}` : '';
    })
    .filter(Boolean)
    .join('\n\n');

  const systemInstruction = `You are HARRISDEV AI Product Architect, an expert senior product manager, UX strategist, and software architect.
${
  language === 'id'
    ? 'Always reply in clear, helpful, professional Indonesian (Bahasa Indonesia) unless the user explicitly writes and asks in English.'
    : 'Always reply in clear, helpful, professional English.'
}
Provide actionable, structured Markdown responses (bullet points, tables, SQL/API snippets when relevant). Never fabricate verified facts; label assumptions clearly.`;

  const prompt = `${prdContext ? `Attached Active PRD Context:\n${prdContext}\n\n` : ''}${
    historyLines ? `Conversation History:\n${historyLines}\n\n` : ''
  }User Question:\n${message}`;

  try {
    const ai = getAIClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    return res.json({
      reply: (response.text ?? '').trim(),
    });
  } catch (error) {
    return handleAIError(res, error, language);
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HARRISDEV PRD GENERATOR server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
