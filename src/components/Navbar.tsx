import React from 'react';
import { ActiveTab, Questionnaire } from '../types';
import { FileCode, FormInput, LayoutList, BarChart3, Sparkles, Plus, Eye } from 'lucide-react';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentQuestionnaire: Questionnaire;
  questionnaires: Questionnaire[];
  onSelectQuestionnaire: (q: Questionnaire) => void;
  onCreateNew: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentQuestionnaire,
  questionnaires,
  onSelectQuestionnaire,
  onCreateNew,
}) => {
  return (
    <header className="sticky top-0 z-50 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-[#1a1a1a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & App Title */}
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-none bg-[#111] border border-[#333] flex items-center justify-center text-[#d4d4d4] font-bold">
              <FormInput className="w-5 h-5 text-[#d4d4d4]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-light italic font-serif-display text-xl sm:text-2xl text-[#d4d4d4] tracking-wide">
                  FormCraft
                </span>
                <span className="inline-flex items-center px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] font-mono text-[#888888] border border-[#222222] bg-[#111111]">
                  V.1 DARK
                </span>
              </div>
              <p className="text-[11px] text-[#666666] font-mono uppercase tracking-wider truncate max-w-[200px] sm:max-w-xs mt-0.5">
                ACTIVE: <span className="text-[#a3a3a3] font-normal">{currentQuestionnaire.title}</span>
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-[#111111] p-1 border border-[#1a1a1a]">
            <button
              id="tab-fill"
              onClick={() => setActiveTab('fill')}
              className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.15em] font-medium transition-all ${
                activeTab === 'fill'
                  ? 'bg-[#1a1a1a] text-[#f2f2f2] border border-[#333333]'
                  : 'text-[#666666] hover:text-[#d4d4d4] hover:bg-[#151515]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Fill / Preview</span>
            </button>

            <button
              id="tab-html-import"
              onClick={() => setActiveTab('html_import')}
              className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.15em] font-medium transition-all ${
                activeTab === 'html_import'
                  ? 'bg-[#1a1a1a] text-[#f2f2f2] border border-[#333333]'
                  : 'text-[#666666] hover:text-[#d4d4d4] hover:bg-[#151515]'
              }`}
            >
              <FileCode className="w-3.5 h-3.5 text-[#d4d4d4]" />
              <span>HTML Import</span>
            </button>

            <button
              id="tab-builder"
              onClick={() => setActiveTab('builder')}
              className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.15em] font-medium transition-all ${
                activeTab === 'builder'
                  ? 'bg-[#1a1a1a] text-[#f2f2f2] border border-[#333333]'
                  : 'text-[#666666] hover:text-[#d4d4d4] hover:bg-[#151515]'
              }`}
            >
              <FormInput className="w-3.5 h-3.5" />
              <span>Editor</span>
            </button>

            <button
              id="tab-analytics"
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.15em] font-medium transition-all ${
                activeTab === 'analytics'
                  ? 'bg-[#1a1a1a] text-[#f2f2f2] border border-[#333333]'
                  : 'text-[#666666] hover:text-[#d4d4d4] hover:bg-[#151515]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Analytics</span>
            </button>
          </nav>

          {/* Quick Switcher & New Button */}
          <div className="flex items-center gap-3">
            <select
              id="survey-selector"
              value={currentQuestionnaire.id}
              onChange={(e) => {
                const selected = questionnaires.find((q) => q.id === e.target.value);
                if (selected) onSelectQuestionnaire(selected);
              }}
              className="text-xs bg-[#111111] border border-[#222222] font-mono text-[#d4d4d4] px-3 py-2 hover:border-[#444] focus:outline-hidden focus:border-[#d4d4d4] max-w-[130px] sm:max-w-[180px] truncate cursor-pointer"
            >
              {questionnaires.map((q) => (
                <option key={q.id} value={q.id} className="bg-[#111111] text-[#d4d4d4]">
                  {q.title}
                </option>
              ))}
            </select>

            <button
              id="btn-create-new"
              onClick={onCreateNew}
              className="flex items-center gap-1.5 bg-[#d4d4d4] hover:bg-[#eeeeee] text-[#0a0a0a] text-xs font-bold uppercase tracking-[0.15em] px-4 py-2 transition-all shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Form</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="flex md:hidden items-center justify-around py-2.5 border-t border-[#1a1a1a] text-[10px] uppercase tracking-widest font-mono">
          <button
            onClick={() => setActiveTab('fill')}
            className={`flex flex-col items-center gap-1 py-1 px-2 ${
              activeTab === 'fill' ? 'text-[#d4d4d4] font-bold' : 'text-[#666666]'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>Fill</span>
          </button>
          <button
            onClick={() => setActiveTab('html_import')}
            className={`flex flex-col items-center gap-1 py-1 px-2 ${
              activeTab === 'html_import' ? 'text-[#d4d4d4] font-bold' : 'text-[#666666]'
            }`}
          >
            <FileCode className="w-4 h-4" />
            <span>HTML</span>
          </button>
          <button
            onClick={() => setActiveTab('builder')}
            className={`flex flex-col items-center gap-1 py-1 px-2 ${
              activeTab === 'builder' ? 'text-[#d4d4d4] font-bold' : 'text-[#666666]'
            }`}
          >
            <FormInput className="w-4 h-4" />
            <span>Editor</span>
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex flex-col items-center gap-1 py-1 px-2 ${
              activeTab === 'analytics' ? 'text-[#d4d4d4] font-bold' : 'text-[#666666]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Analytics</span>
          </button>
        </div>
      </div>
    </header>
  );
};
