import React, { useState } from 'react';
import { Question, QuestionOption, QuestionType, Questionnaire } from '../types';
import { Plus, Trash2, ArrowUp, ArrowDown, Settings, ListPlus, Copy, Save, Sparkles, Check, ChevronDown, ChevronUp } from 'lucide-react';

interface QuestionnaireEditorProps {
  questionnaire: Questionnaire;
  onUpdateQuestionnaire: (updated: Questionnaire) => void;
  onPreview: () => void;
}

export const QuestionnaireEditor: React.FC<QuestionnaireEditorProps> = ({
  questionnaire,
  onUpdateQuestionnaire,
  onPreview,
}) => {
  const [activeTab, setActiveTab] = useState<'questions' | 'settings'>('questions');
  const [saveToast, setSaveToast] = useState(false);

  const updateQuestionnaireState = (newFields: Partial<Questionnaire>) => {
    const updated: Questionnaire = {
      ...questionnaire,
      ...newFields,
      updatedAt: new Date().toISOString(),
    };
    onUpdateQuestionnaire(updated);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  // Add Question
  const handleAddQuestion = (type: QuestionType) => {
    const newQ: Question = {
      id: `q_${Date.now()}`,
      title: 'New Question Title',
      type,
      required: false,
      options:
        type === 'single_choice' || type === 'multiple_choice' || type === 'dropdown'
          ? [
              { id: `opt_1_${Date.now()}`, label: 'Option 1', value: 'Option 1' },
              { id: `opt_2_${Date.now()}`, label: 'Option 2', value: 'Option 2' },
            ]
          : undefined,
      minScale: type === 'rating' ? 1 : type === 'scale' ? 1 : undefined,
      maxScale: type === 'rating' ? 5 : type === 'scale' ? 10 : undefined,
    };

    updateQuestionnaireState({
      questions: [...questionnaire.questions, newQ],
    });
  };

  // Update specific question
  const handleUpdateQuestion = (qIndex: number, fields: Partial<Question>) => {
    const updatedQuestions = [...questionnaire.questions];
    updatedQuestions[qIndex] = { ...updatedQuestions[qIndex], ...fields };
    updateQuestionnaireState({ questions: updatedQuestions });
  };

  // Delete question
  const handleDeleteQuestion = (qIndex: number) => {
    if (questionnaire.questions.length <= 1) {
      alert('Questionnaire must have at least one question.');
      return;
    }
    const updatedQuestions = questionnaire.questions.filter((_, idx) => idx !== qIndex);
    updateQuestionnaireState({ questions: updatedQuestions });
  };

  // Reorder
  const handleMoveQuestion = (qIndex: number, direction: 'up' | 'down') => {
    if (direction === 'up' && qIndex === 0) return;
    if (direction === 'down' && qIndex === questionnaire.questions.length - 1) return;

    const targetIdx = direction === 'up' ? qIndex - 1 : qIndex + 1;
    const updatedQuestions = [...questionnaire.questions];
    const temp = updatedQuestions[qIndex];
    updatedQuestions[qIndex] = updatedQuestions[targetIdx];
    updatedQuestions[targetIdx] = temp;

    updateQuestionnaireState({ questions: updatedQuestions });
  };

  // Options manager
  const handleAddOption = (qIndex: number) => {
    const q = questionnaire.questions[qIndex];
    const currentOptions = q.options || [];
    const newOptNum = currentOptions.length + 1;
    const updatedOptions: QuestionOption[] = [
      ...currentOptions,
      { id: `opt_${Date.now()}`, label: `Option ${newOptNum}`, value: `Option ${newOptNum}` },
    ];
    handleUpdateQuestion(qIndex, { options: updatedOptions });
  };

  const handleUpdateOption = (qIndex: number, optIndex: number, label: string) => {
    const q = questionnaire.questions[qIndex];
    if (!q.options) return;
    const updatedOptions = [...q.options];
    updatedOptions[optIndex] = { ...updatedOptions[optIndex], label, value: label };
    handleUpdateQuestion(qIndex, { options: updatedOptions });
  };

  const handleDeleteOption = (qIndex: number, optIndex: number) => {
    const q = questionnaire.questions[qIndex];
    if (!q.options) return;
    const updatedOptions = q.options.filter((_, idx) => idx !== optIndex);
    handleUpdateQuestion(qIndex, { options: updatedOptions });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      {/* Save Notification Toast */}
      {saveToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1a1a1a] text-[#d4d4d4] font-mono text-xs uppercase tracking-widest px-4 py-3 border border-[#333333] flex items-center gap-2 shadow-2xl">
          <Check className="w-4 h-4 text-[#88ff88]" />
          <span>Changes Saved</span>
        </div>
      )}

      {/* Header Info Editor */}
      <div className="bg-[#111111] border border-[#222222] p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 flex-1">
            <input
              type="text"
              value={questionnaire.title}
              onChange={(e) => updateQuestionnaireState({ title: e.target.value })}
              className="w-full text-2xl font-serif-display font-light italic text-[#f2f2f2] bg-transparent border-b border-transparent hover:border-[#333] focus:border-[#d4d4d4] focus:outline-hidden px-1 py-0.5 transition-colors"
              placeholder="Questionnaire Title..."
            />
            <input
              type="text"
              value={questionnaire.description}
              onChange={(e) => updateQuestionnaireState({ description: e.target.value })}
              className="w-full text-xs text-[#888888] font-sans bg-transparent border-b border-transparent hover:border-[#333] focus:border-[#d4d4d4] focus:outline-hidden px-1 py-0.5 transition-colors"
              placeholder="Questionnaire Description / Instructions..."
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('questions')}
              className={`px-3.5 py-1.5 font-mono text-xs uppercase tracking-widest transition-colors border ${
                activeTab === 'questions'
                  ? 'bg-[#1a1a1a] text-[#f2f2f2] border-[#333333]'
                  : 'text-[#666666] border-transparent hover:text-[#d4d4d4]'
              }`}
            >
              Questions ({questionnaire.questions.length})
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 font-mono text-xs uppercase tracking-widest transition-colors border ${
                activeTab === 'settings'
                  ? 'bg-[#1a1a1a] text-[#f2f2f2] border-[#333333]'
                  : 'text-[#666666] border-transparent hover:text-[#d4d4d4]'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </button>
            <button
              onClick={onPreview}
              className="bg-[#d4d4d4] hover:bg-[#ffffff] text-[#0a0a0a] font-mono text-xs uppercase tracking-widest font-bold px-4 py-2 transition-colors shadow-sm"
            >
              Preview Form
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'questions' ? (
        <div className="space-y-6">
          {/* Question List */}
          {questionnaire.questions.map((q, idx) => (
            <div
              key={q.id}
              className="bg-[#111111] border border-[#222222] p-6 shadow-lg space-y-4 hover:border-[#333333] transition-all"
            >
              {/* Question Header & Order Actions */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <span className="w-7 h-7 bg-[#1a1a1a] border border-[#222] text-[#d4d4d4] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <input
                    type="text"
                    value={q.title}
                    onChange={(e) => handleUpdateQuestion(idx, { title: e.target.value })}
                    className="w-full font-serif-display font-light text-lg text-[#f2f2f2] bg-transparent border-b border-transparent hover:border-[#333] focus:border-[#d4d4d4] focus:outline-hidden px-1 py-0.5"
                  />
                </div>

                <div className="flex items-center gap-1 text-[#666666]">
                  <button
                    onClick={() => handleMoveQuestion(idx, 'up')}
                    disabled={idx === 0}
                    className="p-1 hover:text-[#d4d4d4] disabled:opacity-20"
                    title="Move Up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleMoveQuestion(idx, 'down')}
                    disabled={idx === questionnaire.questions.length - 1}
                    className="p-1 hover:text-[#d4d4d4] disabled:opacity-20"
                    title="Move Down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteQuestion(idx)}
                    className="p-1 hover:text-[#ff6666] ml-1"
                    title="Delete Question"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Type selector & Required toggle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#1a1a1a]">
                <div>
                  <label className="block text-[10px] font-mono text-[#666666] uppercase tracking-widest mb-1">
                    Question Type
                  </label>
                  <select
                    value={q.type}
                    onChange={(e) => handleUpdateQuestion(idx, { type: e.target.value as QuestionType })}
                    className="w-full text-xs font-mono bg-[#0a0a0a] border border-[#222222] p-2 text-[#d4d4d4] focus:outline-hidden focus:border-[#d4d4d4]"
                  >
                    <option value="single_choice" className="bg-[#111]">Single Choice (Radio)</option>
                    <option value="multiple_choice" className="bg-[#111]">Multiple Choice (Checkboxes)</option>
                    <option value="text" className="bg-[#111]">Short Text Input</option>
                    <option value="long_text" className="bg-[#111]">Long Paragraph Text</option>
                    <option value="rating" className="bg-[#111]">Star Rating (1-5)</option>
                    <option value="scale" className="bg-[#111]">Linear Scale (1-10)</option>
                    <option value="dropdown" className="bg-[#111]">Dropdown Select</option>
                    <option value="date" className="bg-[#111]">Date Picker</option>
                  </select>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 pt-5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-mono text-[#a3a3a3] uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={q.required}
                      onChange={(e) => handleUpdateQuestion(idx, { required: e.target.checked })}
                      className="w-4 h-4 accent-[#d4d4d4] bg-[#0a0a0a] border-[#222222]"
                    />
                    <span>Required Field</span>
                  </label>
                </div>
              </div>

              {/* Description Input */}
              <div>
                <label className="block text-[10px] font-mono text-[#666666] uppercase tracking-widest mb-1">
                  Subtext / Description (Optional)
                </label>
                <input
                  type="text"
                  value={q.description || ''}
                  onChange={(e) => handleUpdateQuestion(idx, { description: e.target.value })}
                  placeholder="e.g. Select all options that apply to you..."
                  className="w-full text-xs bg-[#0a0a0a] border border-[#222222] p-2 text-[#a3a3a3] focus:outline-hidden focus:border-[#d4d4d4]"
                />
              </div>

              {/* Option Editor for Choices / Dropdowns */}
              {(q.type === 'single_choice' || q.type === 'multiple_choice' || q.type === 'dropdown') && (
                <div className="space-y-2 pt-2">
                  <span className="block text-[10px] font-mono text-[#666666] uppercase tracking-widest">
                    Answer Choices
                  </span>
                  <div className="space-y-2">
                    {q.options?.map((opt, oIdx) => (
                      <div key={opt.id} className="flex items-center gap-2">
                        <span className="text-xs text-[#666666] font-mono w-4">{oIdx + 1}.</span>
                        <input
                          type="text"
                          value={opt.label}
                          onChange={(e) => handleUpdateOption(idx, oIdx, e.target.value)}
                          className="flex-1 text-xs bg-[#0a0a0a] border border-[#222222] p-2 text-[#d4d4d4] focus:outline-hidden focus:border-[#d4d4d4]"
                          placeholder="Option label..."
                        />
                        <button
                          onClick={() => handleDeleteOption(idx, oIdx)}
                          className="text-[#666666] hover:text-[#ff6666] p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => handleAddOption(idx)}
                    className="flex items-center gap-1.5 text-xs font-mono text-[#d4d4d4] hover:text-[#ffffff] pt-1 uppercase tracking-wider"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Choice</span>
                  </button>
                </div>
              )}
            </div>
          ))}

          {/* Quick Add Question Bar */}
          <div className="bg-[#0e0e0e] border border-dashed border-[#262626] p-6 text-center space-y-3">
            <span className="text-[10px] font-mono text-[#666666] uppercase tracking-widest block">
              Add New Question Type
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => handleAddQuestion('single_choice')}
                className="bg-[#111111] border border-[#222222] hover:border-[#444444] text-[#d4d4d4] text-xs font-mono uppercase tracking-wider px-3.5 py-2 transition-colors"
              >
                + Single Choice
              </button>
              <button
                onClick={() => handleAddQuestion('multiple_choice')}
                className="bg-[#111111] border border-[#222222] hover:border-[#444444] text-[#d4d4d4] text-xs font-mono uppercase tracking-wider px-3.5 py-2 transition-colors"
              >
                + Multiple Choice
              </button>
              <button
                onClick={() => handleAddQuestion('text')}
                className="bg-[#111111] border border-[#222222] hover:border-[#444444] text-[#d4d4d4] text-xs font-mono uppercase tracking-wider px-3.5 py-2 transition-colors"
              >
                + Text Input
              </button>
              <button
                onClick={() => handleAddQuestion('long_text')}
                className="bg-[#111111] border border-[#222222] hover:border-[#444444] text-[#d4d4d4] text-xs font-mono uppercase tracking-wider px-3.5 py-2 transition-colors"
              >
                + Paragraph
              </button>
              <button
                onClick={() => handleAddQuestion('rating')}
                className="bg-[#111111] border border-[#222222] hover:border-[#444444] text-[#d4d4d4] text-xs font-mono uppercase tracking-wider px-3.5 py-2 transition-colors"
              >
                + Star Rating
              </button>
              <button
                onClick={() => handleAddQuestion('scale')}
                className="bg-[#111111] border border-[#222222] hover:border-[#444444] text-[#d4d4d4] text-xs font-mono uppercase tracking-wider px-3.5 py-2 transition-colors"
              >
                + Scale 1-10
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Settings Tab */
        <div className="bg-[#111111] border border-[#222222] p-6 shadow-xl space-y-6">
          <h3 className="text-base font-serif-display font-light text-[#f2f2f2] border-b border-[#1a1a1a] pb-3">
            Questionnaire Display & Behavior Settings
          </h3>

          <div className="space-y-4 font-sans">
            <label className="flex items-center justify-between p-4 bg-[#0a0a0a] border border-[#222222] cursor-pointer">
              <div>
                <span className="block font-medium text-sm text-[#f2f2f2]">One Question Per Page (Wizard Mode)</span>
                <span className="block text-xs text-[#888888] mt-0.5">
                  Presents questions step-by-step with animated transitions rather than a scrolling list.
                </span>
              </div>
              <input
                type="checkbox"
                checked={questionnaire.settings.oneQuestionPerPage}
                onChange={(e) =>
                  updateQuestionnaireState({
                    settings: { ...questionnaire.settings, oneQuestionPerPage: e.target.checked },
                  })
                }
                className="w-5 h-5 accent-[#d4d4d4]"
              />
            </label>

            <label className="flex items-center justify-between p-4 bg-[#0a0a0a] border border-[#222222] cursor-pointer">
              <div>
                <span className="block font-medium text-sm text-[#f2f2f2]">Show Progress Indicator</span>
                <span className="block text-xs text-[#888888] mt-0.5">
                  Displays progress bar and completion percentage at top of form.
                </span>
              </div>
              <input
                type="checkbox"
                checked={questionnaire.settings.showProgressBar}
                onChange={(e) =>
                  updateQuestionnaireState({
                    settings: { ...questionnaire.settings, showProgressBar: e.target.checked },
                  })
                }
                className="w-5 h-5 accent-[#d4d4d4]"
              />
            </label>

            <div>
              <label className="block text-xs font-mono text-[#888888] uppercase tracking-wider mb-1.5">
                Custom Submit Button Label
              </label>
              <input
                type="text"
                value={questionnaire.settings.submitButtonText}
                onChange={(e) =>
                  updateQuestionnaireState({
                    settings: { ...questionnaire.settings, submitButtonText: e.target.value },
                  })
                }
                className="w-full max-w-md p-3 bg-[#0a0a0a] border border-[#222222] text-sm text-[#d4d4d4] font-mono focus:outline-hidden focus:border-[#d4d4d4]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#888888] uppercase tracking-wider mb-1.5">
                Custom Post-Submission Success Message
              </label>
              <input
                type="text"
                value={questionnaire.settings.successMessage}
                onChange={(e) =>
                  updateQuestionnaireState({
                    settings: { ...questionnaire.settings, successMessage: e.target.value },
                  })
                }
                className="w-full max-w-md p-3 bg-[#0a0a0a] border border-[#222222] text-sm text-[#d4d4d4] font-sans focus:outline-hidden focus:border-[#d4d4d4]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
