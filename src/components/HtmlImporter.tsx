import React, { useState } from 'react';
import { Questionnaire } from '../types';
import { parseHtmlToQuestions, generateQuestionnaireHtml } from '../utils/htmlParser';
import { SAMPLE_HTML_CODE } from '../data/sampleQuestionnaires';
import { FileCode, Play, Sparkles, Copy, Check, Download, ArrowRight, Code, Eye, RefreshCw } from 'lucide-react';

interface HtmlImporterProps {
  currentQuestionnaire: Questionnaire;
  onUpdateQuestionnaire: (updated: Questionnaire) => void;
  onSwitchToFill: () => void;
}

export const HtmlImporter: React.FC<HtmlImporterProps> = ({
  currentQuestionnaire,
  onUpdateQuestionnaire,
  onSwitchToFill,
}) => {
  const [htmlCode, setHtmlCode] = useState<string>(
    currentQuestionnaire.rawHtmlSource || SAMPLE_HTML_CODE
  );
  const [activeView, setActiveView] = useState<'editor' | 'rendered_html' | 'export'>('editor');
  const [copied, setCopied] = useState<boolean>(false);
  const [parseSuccessMessage, setParseSuccessMessage] = useState<string | null>(null);

  // Handle parsing the HTML
  const handleConvertHtml = () => {
    try {
      const { questions, title, description } = parseHtmlToQuestions(htmlCode);
      const updated: Questionnaire = {
        ...currentQuestionnaire,
        title: title || currentQuestionnaire.title,
        description: description || currentQuestionnaire.description,
        questions,
        rawHtmlSource: htmlCode,
        updatedAt: new Date().toISOString(),
      };
      onUpdateQuestionnaire(updated);
      setParseSuccessMessage(`Successfully extracted ${questions.length} question(s) from HTML!`);
      setTimeout(() => setParseSuccessMessage(null), 4000);
    } catch (err) {
      alert('Error parsing HTML markup. Please check syntax.');
    }
  };

  const handleLoadSample = () => {
    setHtmlCode(SAMPLE_HTML_CODE);
    const { questions, title, description } = parseHtmlToQuestions(SAMPLE_HTML_CODE);
    const updated: Questionnaire = {
      ...currentQuestionnaire,
      title,
      description,
      questions,
      rawHtmlSource: SAMPLE_HTML_CODE,
      updatedAt: new Date().toISOString(),
    };
    onUpdateQuestionnaire(updated);
    setParseSuccessMessage(`Loaded sample HTML and converted ${questions.length} questions.`);
    setTimeout(() => setParseSuccessMessage(null), 4000);
  };

  const handleCopyHtml = () => {
    navigator.clipboard.writeText(htmlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportFullHtml = () => {
    const exportedCode = generateQuestionnaireHtml(currentQuestionnaire);
    const blob = new Blob([exportedCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentQuestionnaire.title.toLowerCase().replace(/\s+/g, '_')}_questionnaire.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner / Guidance */}
      <div className="bg-[#111111] border border-[#222222] p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 text-[10px] font-mono text-[#888888] uppercase tracking-[0.2em] bg-[#1a1a1a] border border-[#2a2a2a]">
              <FileCode className="w-3.5 h-3.5 text-[#d4d4d4]" />
              HTML Design Importer & Converter
            </div>
            <h2 className="text-2xl sm:text-3xl font-light italic font-serif-display text-[#f2f2f2] tracking-wide">
              Import Existing HTML Design
            </h2>
            <p className="text-[#a3a3a3] text-sm leading-relaxed font-sans">
              Paste your HTML form markup below. Our intelligent parser converts <code className="text-[#d4d4d4] bg-[#0a0a0a] px-1.5 py-0.5 border border-[#222] font-mono">&lt;input&gt;</code>, <code className="text-[#d4d4d4] bg-[#0a0a0a] px-1.5 py-0.5 border border-[#222] font-mono">&lt;select&gt;</code>, <code className="text-[#d4d4d4] bg-[#0a0a0a] px-1.5 py-0.5 border border-[#222] font-mono">&lt;textarea&gt;</code>, and radio/checkbox groups into a live, fillable questionnaire app with response tracking.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              id="btn-load-sample-html"
              onClick={handleLoadSample}
              className="flex items-center gap-2 bg-[#1a1a1a] hover:bg-[#252525] text-[#d4d4d4] border border-[#333] px-4 py-2.5 font-mono text-xs uppercase tracking-widest transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#d4d4d4]" />
              <span>Load Sample HTML</span>
            </button>

            <button
              id="btn-convert-html"
              onClick={handleConvertHtml}
              className="flex items-center gap-2 bg-[#d4d4d4] hover:bg-[#ffffff] text-[#0a0a0a] font-mono text-xs font-bold uppercase tracking-widest px-5 py-2.5 transition-all shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Convert HTML to Questionnaire</span>
            </button>
          </div>
        </div>

        {parseSuccessMessage && (
          <div className="mt-4 p-3 bg-[#0a1a0a] border border-[#224422] text-[#88ff88] text-xs font-mono flex items-center gap-2">
            <Check className="w-4 h-4 text-[#88ff88]" />
            <span>{parseSuccessMessage}</span>
          </div>
        )}
      </div>

      {/* Main Workspace Area */}
      <div className="bg-[#111111] border border-[#222222] shadow-xl overflow-hidden">
        {/* Workspace Controls Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-[#0a0a0a] border-b border-[#222222]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveView('editor')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-widest transition-colors border ${
                activeView === 'editor'
                  ? 'bg-[#1a1a1a] text-[#f2f2f2] border-[#333333]'
                  : 'text-[#666666] border-transparent hover:text-[#d4d4d4]'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>Paste HTML Code</span>
            </button>

            <button
              onClick={() => setActiveView('rendered_html')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-widest transition-colors border ${
                activeView === 'rendered_html'
                  ? 'bg-[#1a1a1a] text-[#f2f2f2] border-[#333333]'
                  : 'text-[#666666] border-transparent hover:text-[#d4d4d4]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Raw HTML Preview</span>
            </button>

            <button
              onClick={() => setActiveView('export')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-widest transition-colors border ${
                activeView === 'export'
                  ? 'bg-[#1a1a1a] text-[#f2f2f2] border-[#333333]'
                  : 'text-[#666666] border-transparent hover:text-[#d4d4d4]'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export HTML</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyHtml}
              className="flex items-center gap-1.5 text-xs font-mono text-[#d4d4d4] bg-[#1a1a1a] hover:bg-[#252525] border border-[#333333] px-3.5 py-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#88ff88]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Code'}</span>
            </button>

            <button
              onClick={onSwitchToFill}
              className="flex items-center gap-1.5 text-xs font-mono text-[#0a0a0a] bg-[#d4d4d4] hover:bg-[#ffffff] px-3.5 py-1.5 font-bold transition-colors"
            >
              <span>Test App</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Workspace Body */}
        {activeView === 'editor' && (
          <div className="p-6">
            <label htmlFor="html-textarea" className="block text-[10px] font-mono text-[#666666] uppercase tracking-widest mb-2">
              HTML Source Code Input
            </label>
            <div className="relative font-mono text-xs">
              <textarea
                id="html-textarea"
                value={htmlCode}
                onChange={(e) => setHtmlCode(e.target.value)}
                rows={18}
                placeholder="Paste your HTML form here... e.g. <form><label>Question</label><input type='text' /></form>"
                className="w-full p-4 bg-[#070707] text-[#d4d4d4] font-mono text-xs leading-relaxed border border-[#222222] focus:outline-hidden focus:border-[#d4d4d4] resize-y"
              />
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-[#666666] font-mono">
              <p>Supports standard tags: &lt;form&gt;, &lt;fieldset&gt;, &lt;legend&gt;, &lt;label&gt;, &lt;input&gt;, &lt;select&gt;, &lt;textarea&gt;.</p>
              <button
                onClick={handleConvertHtml}
                className="font-mono text-xs text-[#d4d4d4] hover:text-[#ffffff] flex items-center gap-1 uppercase tracking-wider"
              >
                <span>Parse and update questionnaire</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {activeView === 'rendered_html' && (
          <div className="p-6 bg-[#0a0a0a] min-h-[400px]">
            <div className="bg-[#111111] p-6 border border-[#222222]">
              <h3 className="text-[10px] font-mono text-[#666666] uppercase tracking-widest mb-4 pb-2 border-b border-[#1a1a1a]">
                Live Rendered HTML Sandbox
              </h3>
              <div
                className="prose max-w-none text-[#d4d4d4]"
                dangerouslySetInnerHTML={{ __html: htmlCode }}
              />
            </div>
          </div>
        )}

        {activeView === 'export' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-serif-display font-light text-[#f2f2f2]">Exported Standalone HTML File</h3>
                <p className="text-xs text-[#888888]">
                  Clean, styled, responsive HTML version of your questionnaire for standalone deployment.
                </p>
              </div>
              <button
                onClick={handleExportFullHtml}
                className="flex items-center gap-2 bg-[#d4d4d4] hover:bg-[#ffffff] text-[#0a0a0a] text-xs font-mono uppercase tracking-widest font-bold px-4 py-2 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .html File</span>
              </button>
            </div>

            <textarea
              readOnly
              value={generateQuestionnaireHtml(currentQuestionnaire)}
              rows={16}
              className="w-full p-4 bg-[#070707] text-[#a3a3a3] font-mono text-xs leading-relaxed border border-[#222222]"
            />
          </div>
        )}
      </div>

      {/* Extracted Questions Preview Cards */}
      <div className="bg-[#111111] border border-[#222222] p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-serif-display font-light text-[#f2f2f2]">
              Converted Questions ({currentQuestionnaire.questions.length})
            </h3>
            <p className="text-xs text-[#888888]">
              Structured form elements parsed and ready for execution.
            </p>
          </div>
          <button
            onClick={onSwitchToFill}
            className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#0a0a0a] bg-[#d4d4d4] hover:bg-[#ffffff] px-4 py-2 font-bold transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Launch Form</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentQuestionnaire.questions.map((q, idx) => (
            <div key={q.id} className="p-4 border border-[#222222] bg-[#0a0a0a] hover:border-[#333333] transition-all space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="font-serif-display text-base text-[#f2f2f2]">
                  <span className="font-mono text-xs text-[#666] mr-2">{String(idx + 1).padStart(2, '0')}.</span>
                  {q.title}
                </span>
                <span className="text-[9px] font-mono uppercase tracking-widest bg-[#1a1a1a] text-[#a3a3a3] border border-[#333333] px-2 py-0.5 shrink-0">
                  {q.type.replace('_', ' ')}
                </span>
              </div>
              {q.description && <p className="text-xs text-[#888888]">{q.description}</p>}
              {q.options && q.options.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {q.options.map((opt) => (
                    <span key={opt.id} className="text-[11px] bg-[#161616] text-[#a3a3a3] px-2 py-0.5 border border-[#262626] font-sans">
                      • {opt.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
