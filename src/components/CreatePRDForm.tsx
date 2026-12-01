import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, RefreshCw, RotateCcw, Sparkles, Wand2 } from 'lucide-react';
import {
  Language,
  PlatformType,
  PRDDocument,
  PRDInput,
  PRDSection,
  ProjectComplexity,
} from '../types/prd';
import { getCopy } from '../constants/i18n';
import { PRD_SECTION_DEFINITIONS, getSectionTitle } from '../constants/prdSections';
import { getHarrisdevSelfPreset, PRD_TEMPLATES } from '../constants/templates';
import { apiService } from '../services/apiService';
import { EMPTY_PRD_INPUT } from '../services/storageService';
import { exportMarkdownString, exportMarkdownToPDF } from '../utils/exportService';

interface CreatePRDFormProps {
  language: Language;
  input: PRDInput;
  onChangeInput: (next: PRDInput) => void;
  onCreatedPRD: (doc: PRDDocument) => void;
  onNotify: (title: string, body: string, type: 'success' | 'info' | 'warning' | 'error') => void;
  pendingAutofillIdea?: string | null;
  onConsumeAutofillIdea?: () => void;
}

const PLATFORM_OPTIONS: PlatformType[] = ['Web', 'Mobile', 'Desktop', 'SaaS', 'API'];
const COMPLEXITY_OPTIONS: ProjectComplexity[] = ['MVP / Simple', 'Medium', 'Enterprise / Complex'];

export const CreatePRDForm: React.FC<CreatePRDFormProps> = ({
  language,
  input,
  onChangeInput,
  onCreatedPRD,
  onNotify,
  pendingAutofillIdea,
  onConsumeAutofillIdea,
}) => {
  const copy = getCopy(language);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAutofilling, setIsAutofilling] = useState(false);
  const [autofillIdea, setAutofillIdea] = useState('');
  const [progressStep, setProgressStep] = useState<0 | 1 | 2 | 3>(0);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [partialResult, setPartialResult] = useState<{
    sections: PRDSection[];
    missingInformation: string[];
    assumptions: string[];
    failedBatch: 1 | 2 | 3 | null;
  }>({
    sections: [],
    missingInformation: [],
    assumptions: [],
    failedBatch: null,
  });

  const handleAIAutofill = useCallback(
    async (explicitIdea?: string) => {
      const ideaToUse = (
        explicitIdea ??
        (autofillIdea.trim() ||
          [input.productName.trim(), input.productDescription.trim()].filter(Boolean).join(' — '))
      ).trim();

      if (!ideaToUse) {
        onNotify(
          language === 'id' ? 'Ide Produk Kosong' : 'Idea Required',
          language === 'id'
            ? 'Tulis ide singkat produk atau klik "Isi Sesuai Aplikasi Ini".'
            : 'Enter a brief product idea or click "Fill This App Spec".',
          'warning'
        );
        return;
      }

      setIsAutofilling(true);
      try {
        const res = await apiService.autofillPRDForm({
          idea: ideaToUse,
          currentInput: input,
          language,
        });
        onChangeInput(res.input);
        setErrors({});
        setAutofillIdea('');
        onNotify(
          language === 'id' ? 'Formulir Terisi Otomatis' : 'Form Auto-Filled',
          res.input.productName,
          'success'
        );
      } catch (err) {
        onNotify(
          language === 'id' ? 'Gagal Isi Otomatis' : 'Auto-Fill Failed',
          err instanceof Error ? err.message : 'Error',
          'error'
        );
      } finally {
        setIsAutofilling(false);
      }
    },
    [autofillIdea, input, language, onChangeInput, onNotify]
  );

  useEffect(() => {
    if (pendingAutofillIdea && pendingAutofillIdea.trim()) {
      const idea = pendingAutofillIdea.trim();
      onConsumeAutofillIdea?.();
      handleAIAutofill(idea);
    }
  }, [pendingAutofillIdea, onConsumeAutofillIdea, handleAIAutofill]);

  const handleFillSelfPreset = () => {
    const preset = getHarrisdevSelfPreset(language);
    onChangeInput(preset);
    setErrors({});
    onNotify(
      language === 'id' ? 'Formulir Diisi Otomatis' : 'Form Auto-Filled',
      preset.productName,
      'success'
    );
  };

  const updateField = <K extends keyof PRDInput>(key: K, value: PRDInput[K]) => {
    onChangeInput({ ...input, [key]: value });
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const togglePlatform = (platform: PlatformType) => {
    const exists = input.platforms.includes(platform);
    const next = exists
      ? input.platforms.filter((p) => p !== platform)
      : [...input.platforms, platform];
    updateField('platforms', next);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const reqMsg = language === 'id' ? 'Wajib diisi.' : 'This field is required.';
    if (!input.productName.trim()) newErrors.productName = reqMsg;
    if (!input.productCategory.trim()) newErrors.productCategory = reqMsg;
    if (!input.productDescription.trim()) newErrors.productDescription = reqMsg;
    if (!input.targetAudience.trim()) newErrors.targetAudience = reqMsg;
    if (!input.businessProblem.trim()) newErrors.businessProblem = reqMsg;
    if (!input.productObjectives.trim()) newErrors.productObjectives = reqMsg;
    if (!input.coreFeatures.trim()) newErrors.coreFeatures = reqMsg;
    if (input.platforms.length === 0) {
      newErrors.platforms = language === 'id' ? 'Pilih minimal 1 platform.' : 'Select at least 1 platform.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const runBatches = async (startFromBatch: 1 | 2 | 3 = 1) => {
    setIsGenerating(true);
    setGenerationError(null);

    let accumulatedSections: PRDSection[] = startFromBatch === 1 ? [] : [...partialResult.sections];
    let missingInformation: string[] = startFromBatch === 1 ? [] : [...partialResult.missingInformation];
    let assumptions: string[] = startFromBatch === 1 ? [] : [...partialResult.assumptions];

    const batches: Array<1 | 2 | 3> = [1, 2, 3].filter((b) => b >= startFromBatch) as Array<1 | 2 | 3>;

    for (const batch of batches) {
      setProgressStep(batch);
      try {
        const res = await apiService.generatePRDBatch(input, batch, language);
        const now = new Date().toISOString();

        const mapped: PRDSection[] = res.sections.map((sec) => {
          const def = PRD_SECTION_DEFINITIONS.find((d) => d.number === sec.number);
          return {
            number: sec.number,
            key: def?.key || `section_${sec.number}`,
            title: def ? getSectionTitle(def, language) : sec.title,
            content: sec.content,
            updatedAt: now,
          };
        });

        // Merge without duplicating section numbers
        const mapByNum = new Map<number, PRDSection>();
        accumulatedSections.forEach((s) => mapByNum.set(s.number, s));
        mapped.forEach((s) => mapByNum.set(s.number, s));
        accumulatedSections = Array.from(mapByNum.values()).sort((a, b) => a.number - b.number);

        if (batch === 1) {
          missingInformation = res.missingInformation || [];
          assumptions = res.assumptions || [];
        }

        setPartialResult({
          sections: accumulatedSections,
          missingInformation,
          assumptions,
          failedBatch: null,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Generation failed';
        setGenerationError(msg);
        setPartialResult({
          sections: accumulatedSections,
          missingInformation,
          assumptions,
          failedBatch: batch,
        });
        setIsGenerating(false);
        onNotify(
          language === 'id' ? 'Generasi PRD Terhenti' : 'PRD Generation Paused',
          msg,
          'error'
        );
        return;
      }
    }

    // Ensure all 25 canonical sections exist even if model skipped one
    const now = new Date().toISOString();
    const finalSections: PRDSection[] = PRD_SECTION_DEFINITIONS.map((def) => {
      const existing = accumulatedSections.find((s) => s.number === def.number);
      return (
        existing || {
          number: def.number,
          key: def.key,
          title: getSectionTitle(def, language),
          content: '',
          updatedAt: now,
        }
      );
    });

    const newDoc: PRDDocument = {
      id: `prd_${Date.now()}`,
      title: input.productName.trim(),
      language,
      input: { ...input },
      sections: finalSections,
      missingInformation,
      assumptions,
      versions: [
        {
          id: `ver_${Date.now()}`,
          label: language === 'id' ? 'Versi Awal AI (v1.0)' : 'Initial AI Draft (v1.0)',
          createdAt: now,
          sections: finalSections,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    setIsGenerating(false);
    setProgressStep(0);
    onCreatedPRD(newDoc);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      onNotify(
        language === 'id' ? 'Formulir Belum Lengkap' : 'Incomplete Form',
        language === 'id'
          ? 'Mohon lengkapi semua kolom wajib bertanda * sebelum generate PRD.'
          : 'Please complete all required fields marked with * before generating.',
        'warning'
      );
      return;
    }
    await runBatches(1);
  };

  const buildBriefMarkdown = (): string => {
    const isId = language === 'id';
    return [
      `## ${isId ? 'Ringkasan Spesifikasi Produk' : 'Product Specification Brief'}`,
      `- **${isId ? 'Nama Produk' : 'Product Name'}:** ${input.productName || '-'}`,
      `- **${isId ? 'Kategori' : 'Category'}:** ${input.productCategory || '-'}`,
      `- **Platform:** ${input.platforms.join(', ') || '-'}`,
      `- **${isId ? 'Kompleksitas' : 'Complexity'}:** ${input.projectComplexity}`,
      `- **Tech Stack:** ${input.preferredTechStack || '-'}`,
      `- **${isId ? 'Model Bisnis' : 'Business Model'}:** ${input.businessModel || '-'}`,
      `- **${isId ? 'Anggaran' : 'Budget'}:** ${input.developmentBudget || '-'}`,
      '',
      `### ${isId ? 'Deskripsi Produk' : 'Product Description'}`,
      input.productDescription || '-',
      '',
      `### ${isId ? 'Target Audiens' : 'Target Audience'}`,
      input.targetAudience || '-',
      '',
      `### ${isId ? 'Masalah Bisnis' : 'Business Problem'}`,
      input.businessProblem || '-',
      '',
      `### ${isId ? 'Tujuan Produk' : 'Product Objectives'}`,
      input.productObjectives || '-',
      '',
      `### ${isId ? 'Fitur Utama' : 'Core Features'}`,
      input.coreFeatures || '-',
      '',
      `### ${isId ? 'Kebutuhan Tambahan' : 'Additional Requirements'}`,
      input.additionalRequirements || '-',
    ].join('\n');
  };

  const handleSaveBrief = (format: 'pdf' | 'md') => {
    if (!validate()) {
      onNotify(
        language === 'id' ? 'Formulir Belum Lengkap' : 'Incomplete Form',
        language === 'id'
          ? 'Mohon lengkapi kolom wajib atau gunakan Isi Otomatis sebelum menyimpan.'
          : 'Please complete required fields or use Auto-Fill before saving.',
        'warning'
      );
      return;
    }

    const title = `${input.productName.trim()} - PRD Brief`;
    const md = buildBriefMarkdown();
    if (format === 'md') {
      exportMarkdownString(title, md);
    } else {
      exportMarkdownToPDF(title, input.productCategory || 'PRD Brief', md, language);
    }
    onNotify(
      language === 'id' ? `Berhasil Disimpan (${format.toUpperCase()})` : `Saved (${format.toUpperCase()})`,
      `${title}.${format}`,
      'success'
    );
  };

  const handleSelectTemplate = (templateId: string) => {
    const tpl = PRD_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    onChangeInput({ ...tpl.input });
    setErrors({});
    onNotify(
      language === 'id' ? 'Templat Dimuat' : 'Template Loaded',
      `${tpl.name}`,
      'info'
    );
  };

  const batchLabels =
    language === 'id'
      ? [
          'Tahap 1/3: Strategi Produk, Persona & Kebutuhan (Bagian 1–9)',
          'Tahap 2/3: User Stories, UI/UX, Arsitektur, DB & API (Bagian 10–17)',
          'Tahap 3/3: Keamanan, MVP, Roadmap, Testing & KPI (Bagian 18–25)',
        ]
      : [
          'Stage 1/3: Strategy, Personas & Requirements (Sections 1–9)',
          'Stage 2/3: User Stories, UI/UX, Architecture, DB & API (Sections 10–17)',
          'Stage 3/3: Security, MVP, Roadmap, Testing & KPIs (Sections 18–25)',
        ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {copy.form.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {copy.form.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label={copy.form.loadTemplate}
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                handleSelectTemplate(e.target.value);
                e.target.value = '';
              }
            }}
            className="px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#0B1325] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="" disabled>
              {copy.form.loadTemplate}
            </option>
            {PRD_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              onChangeInput({ ...EMPTY_PRD_INPUT });
              setErrors({});
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {copy.form.clearForm}
          </button>
        </div>
      </div>

      {/* Auto-Fill Form Bar */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-cyan-500 shrink-0" />
              {copy.form.autofillTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {copy.form.autofillDesc}
            </p>
          </div>
          <button
            type="button"
            disabled={isAutofilling || isGenerating}
            onClick={handleFillSelfPreset}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600/10 text-blue-700 dark:bg-blue-500/15 dark:text-cyan-300 hover:bg-blue-600/20 whitespace-nowrap shrink-0"
          >
            {copy.form.autofillSelfBtn}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={autofillIdea}
            onChange={(e) => setAutofillIdea(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAIAutofill();
              }
            }}
            placeholder={copy.form.autofillPlaceholder}
            className="flex-1 min-w-0 px-3.5 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            disabled={isAutofilling || isGenerating}
            onClick={() => handleAIAutofill()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isAutofilling ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {isAutofilling ? copy.form.autofillLoading : copy.form.autofillBtn}
          </button>
        </div>
      </section>

      {/* Live Generation Progress & Retry Banner */}
      {(isGenerating || generationError) && (
        <div className="rounded-xl border border-blue-500/30 bg-blue-50/70 dark:bg-blue-950/30 p-5 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              {isGenerating ? (
                <Loader2 className="w-4 h-4 text-blue-600 dark:text-cyan-400 animate-spin shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              )}
              <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {isGenerating ? copy.form.generating : generationError}
              </span>
            </div>
            {isGenerating && (
              <span className="text-xs font-mono tabular-nums text-blue-700 dark:text-cyan-300 font-semibold">
                {Math.round((progressStep / 3) * 100)}%
              </span>
            )}
          </div>

          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-300"
              style={{
                width: `${
                  isGenerating
                    ? (progressStep / 3) * 100
                    : partialResult.failedBatch
                    ? ((partialResult.failedBatch - 1) / 3) * 100
                    : 0
                }%`,
              }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            {[1, 2, 3].map((step) => {
              const completed = isGenerating
                ? progressStep > step
                : partialResult.failedBatch
                ? partialResult.failedBatch > step
                : false;
              const active = isGenerating && progressStep === step;
              return (
                <div
                  key={step}
                  className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border ${
                    completed
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : active
                      ? 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-cyan-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {completed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : active ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  ) : (
                    <span className="w-3.5 h-3.5 rounded-full border border-current inline-block shrink-0" />
                  )}
                  <span className="truncate">{batchLabels[step - 1]}</span>
                </div>
              );
            })}
          </div>

          {generationError && partialResult.failedBatch && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => runBatches(partialResult.failedBatch || 1)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {copy.form.retryBatch} ({partialResult.failedBatch}/3)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Dynamic PRD Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-6 sm:p-8 space-y-6"
      >
        {/* Row 1: Name + Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {copy.form.fields.productName}
            </label>
            <input
              type="text"
              value={input.productName}
              onChange={(e) => updateField('productName', e.target.value)}
              placeholder={copy.form.placeholders.productName}
              className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.productName && <p className="mt-1 text-xs text-rose-500">{errors.productName}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {copy.form.fields.productCategory}
            </label>
            <input
              type="text"
              value={input.productCategory}
              onChange={(e) => updateField('productCategory', e.target.value)}
              placeholder={copy.form.placeholders.productCategory}
              className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.productCategory && <p className="mt-1 text-xs text-rose-500">{errors.productCategory}</p>}
          </div>
        </div>

        {/* Product Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            {copy.form.fields.productDescription}
          </label>
          <textarea
            rows={3}
            value={input.productDescription}
            onChange={(e) => updateField('productDescription', e.target.value)}
            placeholder={copy.form.placeholders.productDescription}
            className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.productDescription && <p className="mt-1 text-xs text-rose-500">{errors.productDescription}</p>}
        </div>

        {/* Target Audience & Business Problem */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {copy.form.fields.targetAudience}
            </label>
            <textarea
              rows={3}
              value={input.targetAudience}
              onChange={(e) => updateField('targetAudience', e.target.value)}
              placeholder={copy.form.placeholders.targetAudience}
              className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.targetAudience && <p className="mt-1 text-xs text-rose-500">{errors.targetAudience}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {copy.form.fields.businessProblem}
            </label>
            <textarea
              rows={3}
              value={input.businessProblem}
              onChange={(e) => updateField('businessProblem', e.target.value)}
              placeholder={copy.form.placeholders.businessProblem}
              className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.businessProblem && <p className="mt-1 text-xs text-rose-500">{errors.businessProblem}</p>}
          </div>
        </div>

        {/* Objectives & Core Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {copy.form.fields.productObjectives}
            </label>
            <textarea
              rows={3}
              value={input.productObjectives}
              onChange={(e) => updateField('productObjectives', e.target.value)}
              placeholder={copy.form.placeholders.productObjectives}
              className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.productObjectives && <p className="mt-1 text-xs text-rose-500">{errors.productObjectives}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {copy.form.fields.coreFeatures}
            </label>
            <textarea
              rows={3}
              value={input.coreFeatures}
              onChange={(e) => updateField('coreFeatures', e.target.value)}
              placeholder={copy.form.placeholders.coreFeatures}
              className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.coreFeatures && <p className="mt-1 text-xs text-rose-500">{errors.coreFeatures}</p>}
          </div>
        </div>

        {/* Platform Target (Interactive Toggle Buttons) & Project Complexity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {copy.form.fields.platforms}
            </label>
            <div className="flex flex-wrap gap-2">
              {PLATFORM_OPTIONS.map((platform) => {
                const selected = input.platforms.includes(platform);
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => togglePlatform(platform)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 dark:bg-[#060B18] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-500/60'
                    }`}
                  >
                    {platform}
                  </button>
                );
              })}
            </div>
            {errors.platforms && <p className="mt-1 text-xs text-rose-500">{errors.platforms}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {copy.form.fields.projectComplexity}
            </label>
            <div className="flex flex-wrap gap-2">
              {COMPLEXITY_OPTIONS.map((level) => {
                const active = input.projectComplexity === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => updateField('projectComplexity', level)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-cyan-600 text-white border-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-300 dark:border-cyan-400/60'
                        : 'bg-slate-50 dark:bg-[#060B18] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-cyan-500/50'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tech Stack, Business Model, Budget */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {copy.form.fields.preferredTechStack}
            </label>
            <input
              type="text"
              value={input.preferredTechStack}
              onChange={(e) => updateField('preferredTechStack', e.target.value)}
              placeholder={copy.form.placeholders.preferredTechStack}
              className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {copy.form.fields.businessModel}
            </label>
            <input
              type="text"
              value={input.businessModel}
              onChange={(e) => updateField('businessModel', e.target.value)}
              placeholder={copy.form.placeholders.businessModel}
              className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {copy.form.fields.developmentBudget}
            </label>
            <input
              type="text"
              value={input.developmentBudget}
              onChange={(e) => updateField('developmentBudget', e.target.value)}
              placeholder={copy.form.placeholders.developmentBudget}
              className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Additional Requirements */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            {copy.form.fields.additionalRequirements}
          </label>
          <textarea
            rows={2}
            value={input.additionalRequirements}
            onChange={(e) => updateField('additionalRequirements', e.target.value)}
            placeholder={copy.form.placeholders.additionalRequirements}
            className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => handleSaveBrief('pdf')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              {language === 'id' ? 'Simpan PDF' : 'Save PDF'}
            </button>
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => handleSaveBrief('md')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              {language === 'id' ? 'Simpan MD' : 'Save MD'}
            </button>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-60 shadow-md transition-all whitespace-nowrap"
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {isGenerating ? copy.form.generating : copy.form.generateComplete}
          </button>
        </div>
      </form>
    </div>
  );
};
