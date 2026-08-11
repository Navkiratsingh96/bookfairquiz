import React, { useState } from 'react';
import { Questionnaire, QuestionnaireResponse } from '../types';
import { BarChart3, Users, Clock, CheckCircle, Download, Trash2, Search, Calendar, FileSpreadsheet } from 'lucide-react';

interface AnalyticsDashboardProps {
  questionnaire: Questionnaire;
  responses: QuestionnaireResponse[];
  onClearResponses: () => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  questionnaire,
  responses,
  onClearResponses,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const surveyResponses = responses.filter((r) => r.questionnaireId === questionnaire.id);

  const totalResponses = surveyResponses.length;
  const avgTimeSeconds =
    totalResponses > 0
      ? Math.round(surveyResponses.reduce((acc, r) => acc + (r.timeSpentSeconds || 0), 0) / totalResponses)
      : 0;

  // Filtered list
  const filteredResponses = surveyResponses.filter(
    (r) =>
      r.respondentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      Object.values(r.answers).some((val) => String(val).toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // CSV Export
  const handleExportCSV = () => {
    if (surveyResponses.length === 0) {
      alert('No responses to export yet.');
      return;
    }

    const headers = ['Response ID', 'Submitted At', 'Respondent', 'Time Spent (s)', ...questionnaire.questions.map((q) => `"${q.title}"`)];
    const rows = surveyResponses.map((r) => {
      const qAnswers = questionnaire.questions.map((q) => {
        const val = r.answers[q.id];
        if (Array.isArray(val)) return `"${val.join(', ')}"`;
        return `"${String(val || '').replace(/"/g, '""')}"`;
      });
      return [r.id, r.submittedAt, `"${r.respondentName || 'Anonymous'}"`, r.timeSpentSeconds, ...qAnswers].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${questionnaire.title.toLowerCase().replace(/\s+/g, '_')}_responses.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // JSON Export
  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(surveyResponses, null, 2));
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute('download', `${questionnaire.title.toLowerCase().replace(/\s+/g, '_')}_responses.json`);
    link.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Overview Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-[#111111] border border-[#222222] p-6 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 bg-[#1a1a1a] border border-[#333333] text-[#d4d4d4] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-[#666666] uppercase tracking-widest block">Total Submissions</span>
            <span className="text-2xl font-serif-display text-[#f2f2f2]">{totalResponses}</span>
          </div>
        </div>

        <div className="bg-[#111111] border border-[#222222] p-6 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 bg-[#1a1a1a] border border-[#333333] text-[#d4d4d4] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-[#666666] uppercase tracking-widest block">Avg Completion Time</span>
            <span className="text-2xl font-serif-display text-[#f2f2f2]">
              {Math.floor(avgTimeSeconds / 60)}m {avgTimeSeconds % 60}s
            </span>
          </div>
        </div>

        <div className="bg-[#111111] border border-[#222222] p-6 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 bg-[#1a1a1a] border border-[#333333] text-[#d4d4d4] flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-[#666666] uppercase tracking-widest block">Completion Rate</span>
            <span className="text-2xl font-serif-display text-[#f2f2f2]">{totalResponses > 0 ? '100%' : '0%'}</span>
          </div>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111111] p-6 border border-[#222222] shadow-xl">
        <div>
          <h2 className="text-xl font-serif-display font-light text-[#f2f2f2]">Response Analytics for "{questionnaire.title}"</h2>
          <p className="text-xs text-[#888888] mt-1 font-sans">
            Real-time answer aggregations and breakdown of respondent data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportCSV}
            disabled={totalResponses === 0}
            className="flex items-center gap-2 bg-[#d4d4d4] hover:bg-[#ffffff] disabled:opacity-30 text-[#0a0a0a] text-xs font-mono font-bold uppercase tracking-wider px-4 py-2 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleExportJSON}
            disabled={totalResponses === 0}
            className="flex items-center gap-2 bg-[#1a1a1a] hover:bg-[#222] border border-[#333] disabled:opacity-30 text-[#d4d4d4] text-xs font-mono font-bold uppercase tracking-wider px-4 py-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON</span>
          </button>

          {totalResponses > 0 && (
            <button
              onClick={() => {
                if (confirm('Are you sure you want to clear all responses for this questionnaire?')) {
                  onClearResponses();
                }
              }}
              className="flex items-center gap-1.5 text-xs font-mono text-[#ff6666] hover:text-[#ff8888] px-3 py-2 border border-[#331111] bg-[#1a0808] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Data</span>
            </button>
          )}
        </div>
      </div>

      {/* Per-Question Distribution Breakdown */}
      {totalResponses === 0 ? (
        <div className="bg-[#111111] border border-[#222222] p-12 text-center space-y-3 shadow-xl">
          <BarChart3 className="w-12 h-12 text-[#333333] mx-auto" />
          <h3 className="text-lg font-serif-display font-light text-[#f2f2f2]">No Responses Submitted Yet</h3>
          <p className="text-[#888888] text-xs max-w-sm mx-auto font-sans">
            Fill out the questionnaire in the <span className="font-mono text-[#d4d4d4]">Fill / Preview</span> tab to see live chart metrics here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <h3 className="text-lg font-serif-display font-light text-[#f2f2f2]">Question Answer Summaries</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {questionnaire.questions.map((q, idx) => {
              // Calculate answer distributions
              const answerCounts: Record<string, number> = {};
              let totalAnswersCount = 0;
              let ratingSum = 0;

              surveyResponses.forEach((r) => {
                const val = r.answers[q.id];
                if (val !== undefined && val !== null && val !== '') {
                  if (Array.isArray(val)) {
                    val.forEach((item) => {
                      answerCounts[item] = (answerCounts[item] || 0) + 1;
                      totalAnswersCount++;
                    });
                  } else {
                    const strVal = String(val);
                    answerCounts[strVal] = (answerCounts[strVal] || 0) + 1;
                    totalAnswersCount++;
                    if (q.type === 'rating' || q.type === 'scale') {
                      ratingSum += Number(val);
                    }
                  }
                }
              });

              const avgRating =
                (q.type === 'rating' || q.type === 'scale') && totalAnswersCount > 0
                  ? (ratingSum / totalAnswersCount).toFixed(1)
                  : null;

              return (
                <div key={q.id} className="bg-[#111111] border border-[#222222] p-6 shadow-xl space-y-4">
                  <div className="flex items-start justify-between gap-2 border-b border-[#1a1a1a] pb-3">
                    <div>
                      <span className="text-[10px] font-mono text-[#666666] uppercase tracking-widest">Question {idx + 1}</span>
                      <h4 className="font-serif-display text-base text-[#f2f2f2] leading-snug">{q.title}</h4>
                    </div>
                    {avgRating && (
                      <span className="text-xs font-mono bg-[#1a1a1a] text-[#d4d4d4] px-2.5 py-1 border border-[#333333] shrink-0">
                        Avg: {avgRating} / {q.maxScale || 5}
                      </span>
                    )}
                  </div>

                  {/* Distribution list */}
                  {(q.type === 'single_choice' || q.type === 'multiple_choice' || q.type === 'dropdown') && q.options ? (
                    <div className="space-y-3">
                      {q.options.map((opt) => {
                        const count = answerCounts[opt.value] || 0;
                        const pct = totalResponses > 0 ? Math.round((count / totalResponses) * 100) : 0;
                        return (
                          <div key={opt.id} className="space-y-1">
                            <div className="flex justify-between text-xs font-sans text-[#a3a3a3]">
                              <span>{opt.label}</span>
                              <span className="font-mono text-[#888888]">
                                {count} ({pct}%)
                              </span>
                            </div>
                            <div className="w-full bg-[#0a0a0a] h-2 border border-[#222222] overflow-hidden">
                              <div
                                className="bg-[#d4d4d4] h-full transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : q.type === 'rating' || q.type === 'scale' ? (
                    <div className="space-y-2">
                      {Object.entries(answerCounts).map(([num, count]) => {
                        const pct = totalResponses > 0 ? Math.round((count / totalResponses) * 100) : 0;
                        return (
                          <div key={num} className="flex items-center gap-3 text-xs">
                            <span className="w-20 font-mono text-[#a3a3a3]">{num} Stars/Pts</span>
                            <div className="flex-1 bg-[#0a0a0a] h-2 border border-[#222222] overflow-hidden">
                              <div
                                className="bg-[#d4d4d4] h-full transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-16 text-right font-mono text-[#888888]">{count} ({pct}%)</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Text Responses list */
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {Object.entries(answerCounts).length === 0 ? (
                        <span className="text-xs text-[#666666] italic">No text responses yet</span>
                      ) : (
                        Object.entries(answerCounts).map(([textVal, count], tIdx) => (
                          <div key={tIdx} className="p-3 bg-[#0a0a0a] border border-[#222222] text-xs text-[#a3a3a3] font-sans">
                            "{textVal}"
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Individual Submissions Table */}
          <div className="bg-[#111111] border border-[#222222] shadow-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="text-base font-serif-display font-light text-[#f2f2f2]">Individual Submissions Log</h3>
              <div className="relative">
                <Search className="w-4 h-4 text-[#666666] absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search respondent name or answer..."
                  className="pl-9 pr-4 py-1.5 bg-[#0a0a0a] border border-[#222222] text-xs text-[#d4d4d4] font-sans w-64 focus:outline-hidden focus:border-[#d4d4d4]"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-sans">
                <thead>
                  <tr className="border-b border-[#222222] bg-[#0a0a0a] text-[#888888] font-mono uppercase tracking-wider">
                    <th className="p-3">Respondent</th>
                    <th className="p-3">Submitted At</th>
                    <th className="p-3">Time Spent</th>
                    <th className="p-3">Answer Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1f1f1f] text-[#a3a3a3]">
                  {filteredResponses.map((r) => (
                    <tr key={r.id} className="hover:bg-[#161616] transition-colors">
                      <td className="p-3 font-medium text-[#f2f2f2]">{r.respondentName || 'Anonymous'}</td>
                      <td className="p-3 text-[#888888] font-mono">{new Date(r.submittedAt).toLocaleString()}</td>
                      <td className="p-3 text-[#888888] font-mono">{r.timeSpentSeconds}s</td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1.5 max-w-md">
                          {Object.entries(r.answers).slice(0, 3).map(([qId, val]) => (
                            <span key={qId} className="bg-[#1a1a1a] border border-[#262626] text-[#d4d4d4] px-2 py-0.5 text-[11px] font-mono">
                              {Array.isArray(val) ? val.join(', ') : String(val)}
                            </span>
                          ))}
                          {Object.keys(r.answers).length > 3 && (
                            <span className="text-[#666666] text-[11px] self-center font-mono">
                              +{Object.keys(r.answers).length - 3} more
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
