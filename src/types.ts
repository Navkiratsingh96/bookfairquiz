export type QuestionType =
  | 'single_choice'
  | 'multiple_choice'
  | 'text'
  | 'long_text'
  | 'rating'
  | 'dropdown'
  | 'scale'
  | 'date';

export interface QuestionOption {
  id: string;
  label: string;
  value: string;
}

export interface Question {
  id: string;
  title: string;
  description?: string;
  type: QuestionType;
  required: boolean;
  options?: QuestionOption[];
  placeholder?: string;
  minScale?: number;
  maxScale?: number;
  minScaleLabel?: string;
  maxScaleLabel?: string;
}

export interface QuestionnaireSettings {
  showProgressBar: boolean;
  oneQuestionPerPage: boolean;
  allowAnonymous: boolean;
  submitButtonText: string;
  successMessage: string;
  themeColor: string; // hex or tailwind name
}

export interface Questionnaire {
  id: string;
  title: string;
  description: string;
  coverImage?: string;
  createdAt: string;
  updatedAt: string;
  settings: QuestionnaireSettings;
  questions: Question[];
  rawHtmlSource?: string;
}

export interface QuestionnaireResponse {
  id: string;
  questionnaireId: string;
  submittedAt: string;
  respondentName?: string;
  timeSpentSeconds: number;
  answers: Record<string, any>; // questionId -> value
}

export type ActiveTab = 'fill' | 'html_import' | 'builder' | 'analytics' | 'my_surveys';
