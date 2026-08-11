import React, { useState, useEffect } from 'react';
import { Questionnaire, QuestionnaireResponse } from '../types';
import { CheckCircle2, AlertCircle, ArrowLeft, ArrowRight, Send, Clock, Star, Sparkles, RotateCcw, Share2, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface QuestionnaireViewerProps {
  questionnaire: Questionnaire;
  onSubmitResponse: (response: QuestionnaireResponse) => void;
  onViewAnalytics: () => void;
}

export const QuestionnaireViewer: React.FC<QuestionnaireViewerProps> = ({
  questionnaire,
  onSubmitResponse,
  onViewAnalytics,
}) => {
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [respondentName, setRespondentName] = useState<string>('');
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [timeSpent, setTimeSpent] = useState<number>(0);

  // Timer
  useEffect(() => {
    if (isSubmitted) return;
    const interval = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isSubmitted]);

  // Reset when questionnaire changes
  useEffect(() => {
    setAnswers({});
    setCurrentStep(0);
    setIsSubmitted(false);
    setValidationError(null);
    setTimeSpent(0);
  }, [questionnaire.id]);

  const questions = questionnaire.questions;
  const isMultiStep = questionnaire.settings.oneQuestionPerPage && questions.length > 1;

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setValidationError(null);
  };

  const handleCheckboxToggle = (questionId: string, optionValue: string) => {
    const currentValues: string[] = answers[questionId] || [];
    let updated: string[];
    if (currentValues.includes(optionValue)) {
      updated = currentValues.filter((v) => v !== optionValue);
    } else {
      updated = [...currentValues, optionValue];
    }
    setAnswers((prev) => ({ ...prev, [questionId]: updated }));
    setValidationError(null);
  };

  const validateCurrentStep = (): boolean => {
    if (isMultiStep) {
      const q = questions[currentStep];
      if (q.required) {
        const val = answers[q.id];
        if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
          setValidationError(`Please answer question ${currentStep + 1} before proceeding.`);
          return false;
        }
      }
    } else {
      // Validate all required questions
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        if (q.required) {
          const val = answers[q.id];
          if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
            setValidationError(`Question ${i + 1} ("${q.title}") is required.`);
            return false;
          }
        }
      }
    }
    setValidationError(null);
    return true;
  };

  const handleNextStep = () => {
    if (!validateCurrentStep()) return;
    if (currentStep < questions.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      setValidationError(null);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validateCurrentStep()) return;

    const newResponse: QuestionnaireResponse = {
      id: `resp_${Date.now()}`,
      questionnaireId: questionnaire.id,
      submittedAt: new Date().toISOString(),
      respondentName: respondentName.trim() || 'Anonymous Respondent',
      timeSpentSeconds: timeSpent,
      answers,
    };

    onSubmitResponse(newResponse);
    setIsSubmitted(true);
  };

  const progressPercent = Math.round(((currentStep + 1) / questions.length) * 100);

  // Form submitted thank you screen
  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#111111] border border-[#222222] p-8 sm:p-12 text-center space-y-6 shadow-2xl"
        >
          <div className="w-16 h-16 bg-[#1f1f1f] text-[#d4d4d4] border border-[#333] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-[#d4d4d4]" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-light italic font-serif-display text-[#f2f2f2] tracking-wide">
              Submission Received
            </h2>
            <p className="text-[#a3a3a3] text-sm max-w-md mx-auto font-sans leading-relaxed">
              {questionnaire.settings.successMessage || 'Thank you for taking the time to complete this questionnaire.'}
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-4 p-5 bg-[#0a0a0a] border border-[#1a1a1a] text-left">
            <div>
              <span className="text-[10px] font-mono text-[#666666] uppercase tracking-widest block">Time Elapsed</span>
              <span className="text-lg font-mono text-[#d4d4d4]">{Math.floor(timeSpent / 60)}m {timeSpent % 60}s</span>
            </div>
            <div>
              <span className="text-[10px] font-mono text-[#666666] uppercase tracking-widest block">Questions Answered</span>
              <span className="text-lg font-mono text-[#d4d4d4]">{Object.keys(answers).length} / {questions.length}</span>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => {
                setIsSubmitted(false);
                setAnswers({});
                setCurrentStep(0);
                setTimeSpent(0);
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#1a1a1a] hover:bg-[#252525] text-[#d4d4d4] border border-[#333] font-mono text-xs uppercase tracking-widest px-6 py-3 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Submit Another Response</span>
            </button>

            <button
              onClick={onViewAnalytics}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#d4d4d4] hover:bg-[#ffffff] text-[#0a0a0a] font-mono text-xs uppercase tracking-widest font-bold px-6 py-3 transition-colors shadow-sm"
            >
              <Award className="w-3.5 h-3.5" />
              <span>View Analytics</span>
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Questionnaire Header Card */}
      <div className="bg-[#111111] border border-[#222222] p-6 sm:p-10 space-y-4 shadow-xl">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-[#888888] uppercase tracking-[0.2em] bg-[#1a1a1a] border border-[#2b2b2b] px-2.5 py-1 inline-block">
              Questionnaire
            </span>
            <h1 className="text-2xl sm:text-4xl font-light italic font-serif-display text-[#f2f2f2] tracking-wide pt-1">
              {questionnaire.title}
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#888888] bg-[#181818] border border-[#262626] px-3.5 py-1.5 shrink-0">
            <Clock className="w-3.5 h-3.5 text-[#666]" />
            <span>{Math.floor(timeSpent / 60)}:{String(timeSpent % 60).padStart(2, '0')}</span>
          </div>
        </div>

        {questionnaire.description && (
          <p className="text-[#a3a3a3] text-sm sm:text-base leading-relaxed font-sans">
            {questionnaire.description}
          </p>
        )}

        {/* Optional Name field */}
        {!questionnaire.settings.allowAnonymous && (
          <div className="pt-2 border-t border-[#1a1a1a]">
            <label htmlFor="respondent-name-input" className="block text-xs font-mono text-[#888888] uppercase tracking-wider mb-1.5">
              Your Name / Email (Optional)
            </label>
            <input
              id="respondent-name-input"
              type="text"
              value={respondentName}
              onChange={(e) => setRespondentName(e.target.value)}
              placeholder="e.g. Alex Morgan"
              className="w-full max-w-md px-4 py-2.5 bg-[#0a0a0a] border border-[#262626] text-sm text-[#d4d4d4] font-mono placeholder-[#444] focus:outline-hidden focus:border-[#d4d4d4]"
            />
          </div>
        )}

        {/* Progress Bar */}
        {questionnaire.settings.showProgressBar && (
          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-[11px] font-mono text-[#666666] uppercase tracking-widest">
              <span>Progress</span>
              <span>{isMultiStep ? `Step ${currentStep + 1} of ${questions.length}` : `${Object.keys(answers).length} answered`}</span>
            </div>
            <div className="w-full bg-[#181818] h-1.5 border border-[#222]">
              <div
                className="bg-[#d4d4d4] h-full transition-all duration-300"
                style={{ width: `${isMultiStep ? progressPercent : (Object.keys(answers).length / questions.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Validation Error Banner */}
      {validationError && (
        <div className="p-4 bg-[#1a0a0a] border border-[#441111] text-[#ff9999] text-xs font-mono flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0 text-[#ff5555]" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Form Questions Body */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {isMultiStep ? (
          /* Single question per page step view */
          <AnimatePresence mode="wait">
            <motion.div
              key={questions[currentStep].id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <QuestionCard
                question={questions[currentStep]}
                index={currentStep}
                answer={answers[questions[currentStep].id]}
                onAnswerChange={(val) => handleAnswerChange(questions[currentStep].id, val)}
                onCheckboxToggle={(val) => handleCheckboxToggle(questions[currentStep].id, val)}
              />
            </motion.div>
          </AnimatePresence>
        ) : (
          /* All questions scrolling list */
          questions.map((q, idx) => (
            <QuestionCard
              key={q.id}
              question={q}
              index={idx}
              answer={answers[q.id]}
              onAnswerChange={(val) => handleAnswerChange(q.id, val)}
              onCheckboxToggle={(val) => handleCheckboxToggle(q.id, val)}
            />
          ))
        )}

        {/* Action Controls Footer */}
        <div className="bg-[#111111] border border-[#222222] p-6 flex items-center justify-between gap-4 shadow-xl">
          {isMultiStep ? (
            <>
              <button
                type="button"
                onClick={handlePrevStep}
                disabled={currentStep === 0}
                className={`flex items-center gap-2 px-5 py-3 font-mono text-xs uppercase tracking-widest transition-colors border ${
                  currentStep === 0
                    ? 'text-[#444444] bg-[#0a0a0a] border-[#1a1a1a] cursor-not-allowed'
                    : 'text-[#d4d4d4] bg-[#1a1a1a] hover:bg-[#252525] border-[#333]'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              {currentStep < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="flex items-center gap-2 bg-[#d4d4d4] hover:bg-[#ffffff] text-[#0a0a0a] font-mono text-xs font-bold uppercase tracking-widest px-6 py-3 transition-colors shadow-sm"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-[#d4d4d4] hover:bg-[#ffffff] text-[#0a0a0a] font-mono text-xs font-bold uppercase tracking-widest px-6 py-3 transition-colors shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{questionnaire.settings.submitButtonText || 'Submit Responses'}</span>
                </button>
              )}
            </>
          ) : (
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-[#d4d4d4] hover:bg-[#ffffff] text-[#0a0a0a] font-mono text-xs font-bold uppercase tracking-widest px-6 py-3.5 transition-colors shadow-md"
            >
              <Send className="w-4 h-4" />
              <span>{questionnaire.settings.submitButtonText || 'Submit Responses'}</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

/* Component for individual Question Rendering */
interface QuestionCardProps {
  question: Questionnaire['questions'][0];
  index: number;
  answer: any;
  onAnswerChange: (value: any) => void;
  onCheckboxToggle: (optionValue: string) => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  index,
  answer,
  onAnswerChange,
  onCheckboxToggle,
}) => {
  return (
    <div className="bg-[#111111] border border-[#222222] p-6 sm:p-8 space-y-5 shadow-lg">
      {/* Question Title & Tag */}
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg sm:text-xl font-serif-display font-light text-[#f2f2f2] leading-snug">
            <span className="text-[#888888] font-mono text-sm mr-2">{String(index + 1).padStart(2, '0')}.</span>
            {question.title}
            {question.required && <span className="text-[#a3a3a3] ml-1.5" title="Required">*</span>}
          </h3>
        </div>
        {question.description && (
          <p className="text-xs sm:text-sm text-[#888888] font-sans mt-1.5 leading-relaxed">{question.description}</p>
        )}
      </div>

      {/* Input controls based on type */}
      <div className="pt-2">
        {/* Single Choice Radio Options */}
        {question.type === 'single_choice' && question.options && (
          <div className="space-y-3">
            {question.options.map((opt) => {
              const isSelected = answer === opt.value;
              return (
                <label
                  key={opt.id}
                  onClick={() => onAnswerChange(opt.value)}
                  className={`flex items-center justify-between p-4 border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#1e1e1e] border-[#d4d4d4] text-[#ffffff]'
                      : 'bg-[#0a0a0a] border-[#222222] hover:border-[#444444] text-[#a3a3a3]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        isSelected ? 'border-[#d4d4d4] bg-[#d4d4d4]' : 'border-[#444444]'
                      }`}
                    >
                      {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-[#0a0a0a]" />}
                    </div>
                    <span className="text-sm font-sans">{opt.label}</span>
                  </div>
                </label>
              );
            })}
          </div>
        )}

        {/* Multiple Choice Checkbox Options */}
        {question.type === 'multiple_choice' && question.options && (
          <div className="space-y-3">
            {question.options.map((opt) => {
              const isChecked = Array.isArray(answer) && answer.includes(opt.value);
              return (
                <label
                  key={opt.id}
                  onClick={() => onCheckboxToggle(opt.value)}
                  className={`flex items-center justify-between p-4 border cursor-pointer transition-all ${
                    isChecked
                      ? 'bg-[#1e1e1e] border-[#d4d4d4] text-[#ffffff]'
                      : 'bg-[#0a0a0a] border-[#222222] hover:border-[#444444] text-[#a3a3a3]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-4 h-4 border flex items-center justify-center ${
                        isChecked ? 'border-[#d4d4d4] bg-[#d4d4d4]' : 'border-[#444444]'
                      }`}
                    >
                      {isChecked && <CheckCircle2 className="w-3 h-3 text-[#0a0a0a]" />}
                    </div>
                    <span className="text-sm font-sans">{opt.label}</span>
                  </div>
                </label>
              );
            })}
          </div>
        )}

        {/* Rating / Star Rating */}
        {question.type === 'rating' && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => onAnswerChange(star)}
                  className="p-1 hover:scale-110 transition-transform focus:outline-hidden"
                >
                  <Star
                    className={`w-7 h-7 ${
                      (answer || 0) >= star
                        ? 'fill-[#d4d4d4] text-[#d4d4d4]'
                        : 'text-[#333333] hover:text-[#555555]'
                    }`}
                  />
                </button>
              ))}
              {answer && (
                <span className="ml-3 text-xs font-mono text-[#d4d4d4] bg-[#1a1a1a] border border-[#333] px-3 py-1">
                  {answer} / 5
                </span>
              )}
            </div>
            <div className="flex justify-between text-[11px] font-mono text-[#666666] pt-1">
              <span>{question.minScaleLabel || '1 (Low)'}</span>
              <span>{question.maxScaleLabel || '5 (High)'}</span>
            </div>
          </div>
        )}

        {/* Scale 1 to 10 */}
        {question.type === 'scale' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {Array.from(
                { length: (question.maxScale || 10) - (question.minScale || 1) + 1 },
                (_, i) => (question.minScale || 1) + i
              ).map((num) => {
                const isSelected = answer === num;
                return (
                  <button
                    type="button"
                    key={num}
                    onClick={() => onAnswerChange(num)}
                    className={`w-10 h-10 border font-mono text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-[#d4d4d4] text-[#0a0a0a] border-[#ffffff]'
                        : 'bg-[#0a0a0a] text-[#888888] border-[#222222] hover:border-[#444444] hover:text-[#d4d4d4]'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-between text-[11px] font-mono text-[#666666]">
              <span>{question.minScaleLabel || 'Min'}</span>
              <span>{question.maxScaleLabel || 'Max'}</span>
            </div>
          </div>
        )}

        {/* Dropdown Select */}
        {question.type === 'dropdown' && question.options && (
          <select
            value={answer || ''}
            onChange={(e) => onAnswerChange(e.target.value)}
            className="w-full p-3.5 bg-[#0a0a0a] border border-[#222222] text-sm font-sans text-[#d4d4d4] focus:outline-hidden focus:border-[#d4d4d4] cursor-pointer"
          >
            <option value="" className="bg-[#111] text-[#888]">-- Choose an option --</option>
            {question.options.map((opt) => (
              <option key={opt.id} value={opt.value} className="bg-[#111] text-[#d4d4d4]">
                {opt.label}
              </option>
            ))}
          </select>
        )}

        {/* Long Text Input (Textarea) */}
        {question.type === 'long_text' && (
          <textarea
            value={answer || ''}
            onChange={(e) => onAnswerChange(e.target.value)}
            placeholder={question.placeholder || 'Type your detailed response...'}
            rows={4}
            className="w-full p-4 bg-[#0a0a0a] border border-[#222222] text-sm text-[#d4d4d4] placeholder-[#444444] focus:outline-hidden focus:border-[#d4d4d4] resize-y font-sans"
          />
        )}

        {/* Date Input */}
        {question.type === 'date' && (
          <input
            type="date"
            value={answer || ''}
            onChange={(e) => onAnswerChange(e.target.value)}
            className="p-3.5 bg-[#0a0a0a] border border-[#222222] text-sm font-mono text-[#d4d4d4] focus:outline-hidden focus:border-[#d4d4d4]"
          />
        )}

        {/* Default Text Input */}
        {question.type === 'text' && (
          <input
            type="text"
            value={answer || ''}
            onChange={(e) => onAnswerChange(e.target.value)}
            placeholder={question.placeholder || 'Type your answer...'}
            className="w-full p-4 bg-[#0a0a0a] border border-[#222222] text-sm text-[#d4d4d4] placeholder-[#444444] focus:outline-hidden focus:border-[#d4d4d4] font-sans"
          />
        )}
      </div>
    </div>
  );
};
