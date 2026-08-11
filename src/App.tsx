/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ActiveTab, Questionnaire, QuestionnaireResponse } from './types';
import { INITIAL_QUESTIONNAIRES } from './data/sampleQuestionnaires';
import { Navbar } from './components/Navbar';
import { HtmlImporter } from './components/HtmlImporter';
import { QuestionnaireViewer } from './components/QuestionnaireViewer';
import { QuestionnaireEditor } from './components/QuestionnaireEditor';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';

const STORAGE_KEY_QUESTIONNAIRES = 'formcraft_questionnaires_v1';
const STORAGE_KEY_RESPONSES = 'formcraft_responses_v1';

export default function App() {
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_QUESTIONNAIRES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to parse questionnaires from storage', e);
    }
    return INITIAL_QUESTIONNAIRES;
  });

  const [responses, setResponses] = useState<QuestionnaireResponse[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RESPONSES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse responses from storage', e);
    }
    return [];
  });

  const [activeQuestionnaireId, setActiveQuestionnaireId] = useState<string>(
    questionnaires[0]?.id || 'survey_1'
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('fill');

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_QUESTIONNAIRES, JSON.stringify(questionnaires));
  }, [questionnaires]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_RESPONSES, JSON.stringify(responses));
  }, [responses]);

  const currentQuestionnaire =
    questionnaires.find((q) => q.id === activeQuestionnaireId) || questionnaires[0];

  // Update current questionnaire
  const handleUpdateQuestionnaire = (updated: Questionnaire) => {
    setQuestionnaires((prev) =>
      prev.map((q) => (q.id === updated.id ? updated : q))
    );
  };

  // Submit response
  const handleSubmitResponse = (newResponse: QuestionnaireResponse) => {
    setResponses((prev) => [newResponse, ...prev]);
  };

  // Clear responses for active questionnaire
  const handleClearResponses = () => {
    setResponses((prev) => prev.filter((r) => r.questionnaireId !== currentQuestionnaire.id));
  };

  // Create new questionnaire
  const handleCreateNew = () => {
    const newId = `survey_${Date.now()}`;
    const newSurvey: Questionnaire = {
      id: newId,
      title: 'Untitled Questionnaire',
      description: 'Add questions or paste HTML code to build your survey.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      settings: {
        showProgressBar: true,
        oneQuestionPerPage: false,
        allowAnonymous: false,
        submitButtonText: 'Submit Responses',
        successMessage: 'Thank you for completing the questionnaire!',
        themeColor: '#4F46E5',
      },
      questions: [
        {
          id: `q_${Date.now()}_1`,
          title: 'How satisfied are you with our service?',
          type: 'rating',
          required: true,
          minScale: 1,
          maxScale: 5,
          minScaleLabel: 'Poor',
          maxScaleLabel: 'Excellent',
        },
      ],
    };

    setQuestionnaires((prev) => [newSurvey, ...prev]);
    setActiveQuestionnaireId(newId);
    setActiveTab('html_import');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f2f2f2] font-sans selection:bg-[#222222] selection:text-[#d4d4d4]">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentQuestionnaire={currentQuestionnaire}
        questionnaires={questionnaires}
        onSelectQuestionnaire={(q) => setActiveQuestionnaireId(q.id)}
        onCreateNew={handleCreateNew}
      />

      <main className="pb-16">
        {activeTab === 'fill' && (
          <QuestionnaireViewer
            questionnaire={currentQuestionnaire}
            onSubmitResponse={handleSubmitResponse}
            onViewAnalytics={() => setActiveTab('analytics')}
          />
        )}

        {activeTab === 'html_import' && (
          <HtmlImporter
            currentQuestionnaire={currentQuestionnaire}
            onUpdateQuestionnaire={handleUpdateQuestionnaire}
            onSwitchToFill={() => setActiveTab('fill')}
          />
        )}

        {activeTab === 'builder' && (
          <QuestionnaireEditor
            questionnaire={currentQuestionnaire}
            onUpdateQuestionnaire={handleUpdateQuestionnaire}
            onPreview={() => setActiveTab('fill')}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard
            questionnaire={currentQuestionnaire}
            responses={responses}
            onClearResponses={handleClearResponses}
          />
        )}
      </main>
    </div>
  );
}
