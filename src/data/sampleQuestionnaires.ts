import { Questionnaire } from '../types';

export const SAMPLE_HTML_CODE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Customer Satisfaction & Feedback Survey</title>
</head>
<body>
  <div class="survey-container">
    <h1>Customer Experience Questionnaire</h1>
    <p>Please take 2 minutes to share your thoughts on our latest product release.</p>

    <form id="customerForm">
      <!-- Question 1: Text Name -->
      <div class="form-group">
        <label for="fullName">What is your full name?</label>
        <input type="text" id="fullName" name="fullName" placeholder="e.g. Sarah Jenkins" required />
      </div>

      <!-- Question 2: Overall Rating -->
      <fieldset>
        <legend>How satisfied are you with your overall experience?</legend>
        <label><input type="radio" name="overallRating" value="5" required /> 5 - Extremely Satisfied</label>
        <label><input type="radio" name="overallRating" value="4" /> 4 - Satisfied</label>
        <label><input type="radio" name="overallRating" value="3" /> 3 - Neutral</label>
        <label><input type="radio" name="overallRating" value="2" /> 2 - Dissatisfied</label>
        <label><input type="radio" name="overallRating" value="1" /> 1 - Very Dissatisfied</label>
      </fieldset>

      <!-- Question 3: Features Used (Multiple Checkbox) -->
      <fieldset>
        <legend>Which features do you use most frequently? (Select all that apply)</legend>
        <label><input type="checkbox" name="features" value="Dashboard Analytics" /> Dashboard Analytics</label>
        <label><input type="checkbox" name="features" value="Automated Reports" /> Automated Reports</label>
        <label><input type="checkbox" name="features" value="Team Collaboration" /> Team Collaboration</label>
        <label><input type="checkbox" name="features" value="Mobile Access" /> Mobile Access</label>
      </fieldset>

      <!-- Question 4: Dropdown Role -->
      <div class="form-group">
        <label for="userRole">What best describes your current role?</label>
        <select id="userRole" name="userRole" required>
          <option value="">Select your role</option>
          <option value="Executive / Owner">Executive / Owner</option>
          <option value="Manager / Team Lead">Manager / Team Lead</option>
          <option value="Developer / Designer">Developer / Designer</option>
          <option value="Student / Freelancer">Student / Freelancer</option>
        </select>
      </div>

      <!-- Question 5: Long Text Feedback -->
      <div class="form-group">
        <label for="feedback">What is one improvement you would love to see?</label>
        <textarea id="feedback" name="feedback" rows="4" placeholder="Type your ideas or constructive feedback here..."></textarea>
      </div>

      <button type="submit">Submit Questionnaire</button>
    </form>
  </div>
</body>
</html>`;

export const INITIAL_QUESTIONNAIRES: Questionnaire[] = [
  {
    id: 'survey_1',
    title: 'Customer Satisfaction & Feedback',
    description: 'Help us improve our service by answering 5 quick questions about your recent experience.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    rawHtmlSource: SAMPLE_HTML_CODE,
    settings: {
      showProgressBar: true,
      oneQuestionPerPage: false,
      allowAnonymous: false,
      submitButtonText: 'Submit Responses',
      successMessage: 'Thank you for taking the time to share your feedback!',
      themeColor: '#4F46E5', // Indigo
    },
    questions: [
      {
        id: 'q_name',
        title: 'What is your full name?',
        type: 'text',
        required: true,
        placeholder: 'e.g. Sarah Jenkins',
      },
      {
        id: 'q_satisfaction',
        title: 'How satisfied are you with your overall experience?',
        type: 'rating',
        required: true,
        minScale: 1,
        maxScale: 5,
        minScaleLabel: 'Very Dissatisfied',
        maxScaleLabel: 'Extremely Satisfied',
      },
      {
        id: 'q_features',
        title: 'Which features do you use most frequently?',
        description: 'Select all that apply to your daily workflow.',
        type: 'multiple_choice',
        required: false,
        options: [
          { id: 'o1', label: 'Dashboard Analytics', value: 'Dashboard Analytics' },
          { id: 'o2', label: 'Automated Reports', value: 'Automated Reports' },
          { id: 'o3', label: 'Team Collaboration', value: 'Team Collaboration' },
          { id: 'o4', label: 'Mobile Access', value: 'Mobile Access' },
        ],
      },
      {
        id: 'q_role',
        title: 'What best describes your current role?',
        type: 'dropdown',
        required: true,
        options: [
          { id: 'r1', label: 'Executive / Owner', value: 'Executive / Owner' },
          { id: 'r2', label: 'Manager / Team Lead', value: 'Manager / Team Lead' },
          { id: 'r3', label: 'Developer / Designer', value: 'Developer / Designer' },
          { id: 'r4', label: 'Student / Freelancer', value: 'Student / Freelancer' },
        ],
      },
      {
        id: 'q_improvement',
        title: 'What is one improvement you would love to see?',
        type: 'long_text',
        required: false,
        placeholder: 'Type your ideas or constructive feedback here...',
      },
    ],
  },
  {
    id: 'survey_2',
    title: 'Product Design & UI Preference Quiz',
    description: 'A quick 3-question survey assessing user design aesthetics and light vs dark preference.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    settings: {
      showProgressBar: true,
      oneQuestionPerPage: true,
      allowAnonymous: true,
      submitButtonText: 'Finish Quiz',
      successMessage: 'Awesome! Your design preferences have been recorded.',
      themeColor: '#0EA5E9', // Sky blue
    },
    questions: [
      {
        id: 'q_theme',
        title: 'Which interface color palette do you prefer?',
        type: 'single_choice',
        required: true,
        options: [
          { id: 't1', label: 'Clean High-Contrast Light Mode', value: 'light' },
          { id: 't2', label: 'Sleek Dark Luxe Mode', value: 'dark' },
          { id: 't3', label: 'System Default Auto', value: 'auto' },
        ],
      },
      {
        id: 'q_navigation',
        title: 'How do you prefer navigating long forms?',
        type: 'single_choice',
        required: true,
        options: [
          { id: 'n1', label: 'Single Scrolling Page (All at once)', value: 'scroll' },
          { id: 'n2', label: 'Step-by-step wizard (One question per page)', value: 'step' },
        ],
      },
      {
        id: 'q_rating_ui',
        title: 'Rate the visual cleanliness of this questionnaire web app',
        type: 'scale',
        required: true,
        minScale: 1,
        maxScale: 10,
        minScaleLabel: 'Needs work',
        maxScaleLabel: 'Pristine design',
      },
    ],
  },
];
