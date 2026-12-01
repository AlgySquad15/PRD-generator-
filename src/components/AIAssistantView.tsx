import React, { useState } from 'react';
import { Bot, Check, Copy, Download, Loader2, RotateCcw, Send, Sparkles } from 'lucide-react';
import { AITransformAction, ChatMessage, Language, PRDDocument } from '../types/prd';
import { getCopy } from '../constants/i18n';
import { apiService } from '../services/apiService';
import { EMPTY_PRD_INPUT } from '../services/storageService';
import {
  buildFullPRDMarkdown,
  exportMarkdownString,
  exportMarkdownToPDF,
} from '../utils/exportService';
import { renderSafeMarkdown } from '../utils/markdown';

interface AIAssistantViewProps {
  language: Language;
  prds: PRDDocument[];
  onNotify: (title: string, body: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({
  language,
  prds,
  onNotify,
}) => {
  const copy = getCopy(language);
  const [selectedPrdId, setSelectedPrdId] = useState<string>(prds[0]?.id || '');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMsg, setInputMsg] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [runningTool, setRunningTool] = useState<AITransformAction | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  const attachedDoc = prds.find((p) => p.id === selectedPrdId) || null;

  const quickTools: Array<{ id: AITransformAction; labelId: string; labelEn: string }> = [
    { id: 'analyze', labelId: 'Analisis Ide Produk', labelEn: 'Analyze Product Ideas' },
    { id: 'missing', labelId: 'Temukan Kebutuhan Hilang', labelEn: 'Find Missing Requirements' },
    { id: 'user_stories', labelId: 'Buat User Stories', labelEn: 'Generate User Stories' },
    { id: 'database_schema', labelId: 'Buat Skema Database', labelEn: 'Generate Database Schema' },
    { id: 'api_docs', labelId: 'Buat Dokumentasi API', labelEn: 'Generate API Docs' },
    { id: 'dev_tasks', labelId: 'Buat Tugas Pengembangan', labelEn: 'Generate Dev Tasks' },
    { id: 'tech_specs', labelId: 'Buat Spesifikasi Teknis', labelEn: 'Generate Technical Specs' },
  ];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputMsg.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputMsg('');
    setIsSending(true);

    try {
      const prdContext = attachedDoc
        ? buildFullPRDMarkdown(attachedDoc, language).slice(0, 14000)
        : undefined;
      const res = await apiService.sendChatMessage({
        message: trimmed,
        history: nextHistory,
        prdContext,
        language,
      });

      const assistantMsg: ChatMessage = {
        id: `msg_${Date.now()}_ai`,
        role: 'assistant',
        content: res.reply,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Chat error';
      onNotify(
        language === 'id' ? 'Asisten AI Gagal Merespons' : 'AI Assistant Error',
        msg,
        'error'
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleRunQuickTool = async (action: AITransformAction) => {
    if (runningTool || isSending) return;
    setRunningTool(action);
    try {
      const prdInput = attachedDoc
        ? attachedDoc.input
        : {
            ...EMPTY_PRD_INPUT,
            productName: inputMsg.trim() || 'New Digital Product',
            productDescription:
              inputMsg.trim() ||
              (language === 'id'
                ? 'Aplikasi perangkat lunak modern skala produksi'
                : 'Production-grade modern software application'),
          };
      const content = attachedDoc ? buildFullPRDMarkdown(attachedDoc, language).slice(0, 14000) : '';

      const res = await apiService.transformPRD({
        action,
        input: prdInput,
        content,
        language,
      });

      const toolLabel = quickTools.find((t) => t.id === action);
      const userStub: ChatMessage = {
        id: `msg_${Date.now()}`,
        role: 'user',
        content: language === 'id' ? toolLabel?.labelId || action : toolLabel?.labelEn || action,
        createdAt: new Date().toISOString(),
      };
      const aiReply: ChatMessage = {
        id: `msg_${Date.now()}_tool`,
        role: 'assistant',
        content: res.result,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userStub, aiReply]);
      onNotify(
        language === 'id' ? 'Artefak AI Dihasilkan' : 'AI Artifact Generated',
        language === 'id' ? toolLabel?.labelId || action : toolLabel?.labelEn || action,
        'success'
      );
    } catch (err) {
      onNotify(
        language === 'id' ? 'Gagal Menjalankan Alat AI' : 'AI Tool Error',
        err instanceof Error ? err.message : 'Error',
        'error'
      );
    } finally {
      setRunningTool(null);
    }
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsgId(id);
      setTimeout(() => setCopiedMsgId(null), 1600);
    } catch {
      onNotify('Copy failed', 'Clipboard unavailable', 'warning');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {copy.assistant.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {copy.assistant.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {copy.assistant.attachPrd}
          </label>
          <select
            value={selectedPrdId}
            onChange={(e) => setSelectedPrdId(e.target.value)}
            className="px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#0B1325] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 max-w-[220px]"
          >
            <option value="">{copy.assistant.noPrdAttached}</option>
            {prds.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Quick Engineering Tools */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] p-5 space-y-3 h-fit">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            {copy.assistant.quickToolsTitle}
          </h2>
          <div className="space-y-2">
            {quickTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                disabled={runningTool !== null || isSending}
                onClick={() => handleRunQuickTool(tool.id)}
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-500/50 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 disabled:opacity-50 transition-colors"
              >
                <span>{language === 'id' ? tool.labelId : tool.labelEn}</span>
                {runningTool === tool.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500 shrink-0" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                )}
              </button>
            ))}
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white border border-slate-200 dark:border-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {copy.assistant.clearChat}
            </button>
          )}
        </aside>

        {/* Chat Workspace */}
        <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1325] flex flex-col h-[620px]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto">
                <div className="w-11 h-11 rounded-xl bg-blue-600/10 text-blue-600 dark:text-cyan-400 flex items-center justify-center mb-3">
                  <Bot className="w-5 h-5" />
                </div>
                <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  {language === 'id' ? 'Siap Membantu Arsitektur PRD Anda' : 'Ready to Architect Your Product'}
                </p>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {language === 'id'
                    ? 'Tanyakan apa saja atau pilih salah satu tombol alat AI cepat di sebelah kiri. Anda juga dapat menautkan PRD tersimpan sebagai konteks.'
                    : 'Ask any product or engineering question, or trigger a one-click AI engineering tool on the left.'}
                </p>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-xl px-4 py-3 text-sm ${
                      m.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {m.role === 'user' ? (
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    ) : (
                      <div
                        className="prd-prose"
                        dangerouslySetInnerHTML={{ __html: renderSafeMarkdown(m.content) }}
                      />
                    )}
                  </div>
                  {m.role === 'assistant' && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleCopy(m.content, m.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                      >
                        {copiedMsgId === m.id ? (
                          <Check className="w-3 h-3 text-emerald-500" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        {copy.assistant.copyOutput}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const title = attachedDoc ? `${attachedDoc.title} - AI Output` : 'HARRISDEV AI Output';
                          exportMarkdownToPDF(title, 'HARRISDEV AI Product Architect', m.content, language);
                          onNotify(
                            language === 'id' ? 'Disimpan ke PDF' : 'Saved as PDF',
                            `${title}.pdf`,
                            'success'
                          );
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-cyan-400 hover:underline"
                      >
                        <Download className="w-3 h-3" />
                        {language === 'id' ? 'Simpan PDF' : 'Save PDF'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const title = attachedDoc ? `${attachedDoc.title}-AI` : 'HARRISDEV-AI-Output';
                          exportMarkdownString(title, m.content);
                          onNotify(
                            language === 'id' ? 'Disimpan ke MD' : 'Saved as MD',
                            `${title}.md`,
                            'success'
                          );
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-cyan-400 hover:underline"
                      >
                        <Download className="w-3 h-3" />
                        {language === 'id' ? 'Simpan MD' : 'Save MD'}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
            {(isSending || runningTool) && (
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                <span>{language === 'id' ? 'Gemini AI sedang menyusun jawaban...' : 'Gemini AI is thinking...'}</span>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSend}
            className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder={copy.assistant.inputPlaceholder}
              className="flex-1 px-4 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#060B18] border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={!inputMsg.trim() || isSending || runningTool !== null}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              {copy.assistant.sendBtn}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
