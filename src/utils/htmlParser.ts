import { Question, QuestionOption, QuestionType, Questionnaire } from '../types';

/**
 * Parses raw HTML string and extracts form inputs into structured Question objects.
 */
export function parseHtmlToQuestions(htmlString: string): {
  questions: Question[];
  title: string;
  description: string;
} {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');

  // Extract title from <title>, <h1>, or <h2>
  let title = 'Imported Questionnaire';
  const titleEl = doc.querySelector('title') || doc.querySelector('h1') || doc.querySelector('h2');
  if (titleEl && titleEl.textContent?.trim()) {
    title = titleEl.textContent.trim();
  }

  // Extract description from meta or paragraph under title
  let description = 'Questionnaire imported from custom HTML markup.';
  const descEl = doc.querySelector('p') || doc.querySelector('meta[name="description"]');
  if (descEl) {
    const text = descEl.getAttribute('content') || descEl.textContent;
    if (text && text.trim()) {
      description = text.trim();
    }
  }

  const questions: Question[] = [];
  let questionCounter = 1;

  // Process fieldsets first, or search for inputs directly
  const fieldsets = Array.from(doc.querySelectorAll('fieldset'));

  if (fieldsets.length > 0) {
    fieldsets.forEach((fieldset) => {
      const legend = fieldset.querySelector('legend');
      const questionTitle = legend?.textContent?.trim() || `Group ${questionCounter}`;
      
      // Check inputs inside this fieldset
      const inputs = Array.from(fieldset.querySelectorAll('input, select, textarea'));
      if (inputs.length > 0) {
        const parsedQuestion = parseInputGroup(fieldset, questionTitle, `q_${Date.now()}_${questionCounter++}`);
        if (parsedQuestion) questions.push(parsedQuestion);
      }
    });
  }

  // Process forms or remaining elements
  const container = doc.querySelector('form') || doc.body;
  
  // Find top-level form-group wrappers, labels with inputs, or standalone inputs
  const formGroups = Array.from(container.querySelectorAll('.form-group, .question, .field, .input-group, div:has(label)'));

  if (formGroups.length > 0) {
    formGroups.forEach((group) => {
      // Avoid parsing already parsed fieldsets
      if (group.closest('fieldset') && fieldsets.length > 0) return;

      const label = group.querySelector('label');
      const labelText = label?.textContent?.trim() || `Question ${questionCounter}`;
      const q = parseInputGroup(group, labelText, `q_${Date.now()}_${questionCounter++}`);
      if (q && !questions.some(existing => existing.title === q.title)) {
        questions.push(q);
      }
    });
  }

  // Fallback: If no form groups matched, query all inputs directly
  if (questions.length === 0) {
    const allInputs = Array.from(container.querySelectorAll('input, select, textarea'));
    const processedNames = new Set<string>();

    allInputs.forEach((input) => {
      const name = input.getAttribute('name') || input.id || `input_${questionCounter}`;
      if (processedNames.has(name) && input.getAttribute('type') !== 'radio') return;
      
      const typeAttr = input.getAttribute('type') || 'text';
      if (typeAttr === 'hidden' || typeAttr === 'submit' || typeAttr === 'button') return;

      processedNames.add(name);

      // Find label
      let labelText = '';
      if (input.id) {
        const labelFor = doc.querySelector(`label[for="${input.id}"]`);
        if (labelFor) labelText = labelFor.textContent?.trim() || '';
      }
      if (!labelText) {
        const parentLabel = input.closest('label');
        if (parentLabel) labelText = parentLabel.textContent?.replace(input.outerHTML, '').trim() || '';
      }
      if (!labelText) {
        labelText = input.getAttribute('name') || input.getAttribute('placeholder') || `Question ${questionCounter}`;
      }

      if (typeAttr === 'radio') {
        const radioGroup = Array.from(container.querySelectorAll(`input[type="radio"][name="${name}"]`));
        const options: QuestionOption[] = radioGroup.map((r, i) => {
          let optLabel = r.getAttribute('value') || `Option ${i + 1}`;
          if (r.id) {
            const l = doc.querySelector(`label[for="${r.id}"]`);
            if (l) optLabel = l.textContent?.trim() || optLabel;
          }
          return { id: `opt_${i}_${Date.now()}`, label: optLabel, value: r.getAttribute('value') || optLabel };
        });

        questions.push({
          id: `q_${Date.now()}_${questionCounter++}`,
          title: labelText,
          type: 'single_choice',
          required: input.hasAttribute('required'),
          options,
        });
      } else if (typeAttr === 'checkbox') {
        const checkGroup = Array.from(container.querySelectorAll(`input[type="checkbox"][name="${name}"]`));
        if (checkGroup.length > 1) {
          const options: QuestionOption[] = checkGroup.map((c, i) => {
            let optLabel = c.getAttribute('value') || `Option ${i + 1}`;
            if (c.id) {
              const l = doc.querySelector(`label[for="${c.id}"]`);
              if (l) optLabel = l.textContent?.trim() || optLabel;
            }
            return { id: `opt_${i}_${Date.now()}`, label: optLabel, value: c.getAttribute('value') || optLabel };
          });

          questions.push({
            id: `q_${Date.now()}_${questionCounter++}`,
            title: labelText,
            type: 'multiple_choice',
            required: input.hasAttribute('required'),
            options,
          });
        } else {
          questions.push({
            id: `q_${Date.now()}_${questionCounter++}`,
            title: labelText,
            type: 'multiple_choice',
            required: input.hasAttribute('required'),
            options: [{ id: `opt_0_${Date.now()}`, label: 'Yes / Agree', value: 'yes' }],
          });
        }
      } else if (input.tagName.toLowerCase() === 'select') {
        const select = input as HTMLSelectElement;
        const options: QuestionOption[] = Array.from(select.querySelectorAll('option'))
          .filter(opt => opt.value !== '' || opt.textContent?.trim() !== '')
          .map((opt, i) => ({
            id: `opt_${i}_${Date.now()}`,
            label: opt.textContent?.trim() || opt.value,
            value: opt.value || opt.textContent?.trim() || '',
          }));

        questions.push({
          id: `q_${Date.now()}_${questionCounter++}`,
          title: labelText,
          type: 'dropdown',
          required: input.hasAttribute('required'),
          options,
        });
      } else if (input.tagName.toLowerCase() === 'textarea') {
        questions.push({
          id: `q_${Date.now()}_${questionCounter++}`,
          title: labelText,
          type: 'long_text',
          required: input.hasAttribute('required'),
          placeholder: input.getAttribute('placeholder') || 'Enter your response...',
        });
      } else {
        questions.push({
          id: `q_${Date.now()}_${questionCounter++}`,
          title: labelText,
          type: typeAttr === 'date' ? 'date' : 'text',
          required: input.hasAttribute('required'),
          placeholder: input.getAttribute('placeholder') || 'Enter your answer...',
        });
      }
    });
  }

  // Provide a fallback question if nothing could be parsed
  if (questions.length === 0) {
    questions.push({
      id: `q_${Date.now()}_1`,
      title: 'How satisfied are you with our service?',
      type: 'rating',
      required: true,
      minScale: 1,
      maxScale: 5,
      minScaleLabel: 'Poor',
      maxScaleLabel: 'Excellent',
    });
  }

  return { questions, title, description };
}

function parseInputGroup(container: Element, title: string, id: string): Question | null {
  const doc = container.ownerDocument;

  // Check for radio buttons inside group
  const radios = Array.from(container.querySelectorAll('input[type="radio"]'));
  if (radios.length > 0) {
    const options: QuestionOption[] = radios.map((r, i) => {
      let optLabel = r.getAttribute('value') || `Option ${i + 1}`;
      if (r.id) {
        const l = doc.querySelector(`label[for="${r.id}"]`);
        if (l) optLabel = l.textContent?.trim() || optLabel;
      }
      return { id: `opt_${i}_${Date.now()}`, label: optLabel, value: r.getAttribute('value') || optLabel };
    });

    return {
      id,
      title,
      type: 'single_choice',
      required: radios.some(r => r.hasAttribute('required')),
      options,
    };
  }

  // Check for checkboxes inside group
  const checkboxes = Array.from(container.querySelectorAll('input[type="checkbox"]'));
  if (checkboxes.length > 0) {
    const options: QuestionOption[] = checkboxes.map((c, i) => {
      let optLabel = c.getAttribute('value') || `Option ${i + 1}`;
      if (c.id) {
        const l = doc.querySelector(`label[for="${c.id}"]`);
        if (l) optLabel = l.textContent?.trim() || optLabel;
      }
      return { id: `opt_${i}_${Date.now()}`, label: optLabel, value: c.getAttribute('value') || optLabel };
    });

    return {
      id,
      title,
      type: 'multiple_choice',
      required: checkboxes.some(c => c.hasAttribute('required')),
      options,
    };
  }

  // Select element
  const select = container.querySelector('select');
  if (select) {
    const options: QuestionOption[] = Array.from(select.querySelectorAll('option'))
      .filter(opt => opt.value !== '' || opt.textContent?.trim() !== '')
      .map((opt, i) => ({
        id: `opt_${i}_${Date.now()}`,
        label: opt.textContent?.trim() || opt.value,
        value: opt.value || opt.textContent?.trim() || '',
      }));

    return {
      id,
      title,
      type: 'dropdown',
      required: select.hasAttribute('required'),
      options,
    };
  }

  // Textarea
  const textarea = container.querySelector('textarea');
  if (textarea) {
    return {
      id,
      title,
      type: 'long_text',
      required: textarea.hasAttribute('required'),
      placeholder: textarea.getAttribute('placeholder') || 'Type your detailed response...',
    };
  }

  // Text/Date/Number input
  const input = container.querySelector('input');
  if (input) {
    const typeAttr = input.getAttribute('type') || 'text';
    if (typeAttr === 'submit' || typeAttr === 'button' || typeAttr === 'hidden') return null;

    return {
      id,
      title,
      type: typeAttr === 'date' ? 'date' : 'text',
      required: input.hasAttribute('required'),
      placeholder: input.getAttribute('placeholder') || 'Enter answer...',
    };
  }

  return null;
}

/**
 * Generates clean, responsive HTML code from a Questionnaire structure.
 */
export function generateQuestionnaireHtml(questionnaire: Questionnaire): string {
  const questionsHtml = questionnaire.questions.map((q, idx) => {
    let inputControlHtml = '';

    if (q.type === 'single_choice' && q.options) {
      inputControlHtml = q.options.map((opt, oIdx) => `
      <div class="option-item" style="margin-bottom: 8px;">
        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
          <input type="radio" name="${q.id}" value="${opt.value}" ${q.required && oIdx === 0 ? 'required' : ''} />
          <span>${opt.label}</span>
        </label>
      </div>`).join('');
    } else if (q.type === 'multiple_choice' && q.options) {
      inputControlHtml = q.options.map((opt) => `
      <div class="option-item" style="margin-bottom: 8px;">
        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
          <input type="checkbox" name="${q.id}" value="${opt.value}" />
          <span>${opt.label}</span>
        </label>
      </div>`).join('');
    } else if (q.type === 'dropdown' && q.options) {
      const opts = q.options.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('\n          ');
      inputControlHtml = `
      <select name="${q.id}" ${q.required ? 'required' : ''} style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #CBD5E1;">
        <option value="">-- Select an option --</option>
        ${opts}
      </select>`;
    } else if (q.type === 'long_text') {
      inputControlHtml = `
      <textarea name="${q.id}" placeholder="${q.placeholder || ''}" ${q.required ? 'required' : ''} rows="4" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #CBD5E1; font-family: inherit;"></textarea>`;
    } else if (q.type === 'rating' || q.type === 'scale') {
      const min = q.minScale || 1;
      const max = q.maxScale || 5;
      let scaleItems = '';
      for (let i = min; i <= max; i++) {
        scaleItems += `
        <label style="display: inline-flex; flex-direction: column; align-items: center; margin-right: 12px; cursor: pointer;">
          <input type="radio" name="${q.id}" value="${i}" ${q.required ? 'required' : ''} />
          <span style="font-size: 14px; margin-top: 4px;">${i}</span>
        </label>`;
      }
      inputControlHtml = `
      <div style="display: flex; align-items: center; flex-wrap: wrap; margin-top: 6px;">
        ${q.minScaleLabel ? `<span style="font-size: 12px; color: #64748B; margin-right: 12px;">${q.minScaleLabel}</span>` : ''}
        ${scaleItems}
        ${q.maxScaleLabel ? `<span style="font-size: 12px; color: #64748B; margin-left: 4px;">${q.maxScaleLabel}</span>` : ''}
      </div>`;
    } else if (q.type === 'date') {
      inputControlHtml = `
      <input type="date" name="${q.id}" ${q.required ? 'required' : ''} style="padding: 10px; border-radius: 8px; border: 1px solid #CBD5E1;" />`;
    } else {
      inputControlHtml = `
      <input type="text" name="${q.id}" placeholder="${q.placeholder || ''}" ${q.required ? 'required' : ''} style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #CBD5E1;" />`;
    }

    return `
    <!-- Question ${idx + 1} -->
    <fieldset class="form-group" style="border: 1px solid #E2E8F0; border-radius: 12px; padding: 20px; margin-bottom: 20px; background-color: #FFFFFF;">
      <legend style="font-weight: 600; font-size: 16px; padding: 0 8px; color: #1E293B;">
        ${idx + 1}. ${q.title} ${q.required ? '<span style="color: #EF4444;">*</span>' : ''}
      </legend>
      ${q.description ? `<p style="font-size: 14px; color: #64748B; margin-top: 4px; margin-bottom: 12px;">${q.description}</p>` : ''}
      <div style="margin-top: 10px;">
        ${inputControlHtml}
      </div>
    </fieldset>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${questionnaire.title}</title>
  <style>
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      background-color: #F8FAFC;
      color: #0F172A;
      margin: 0;
      padding: 24px;
      line-height: 1.5;
    }
    .container {
      max-width: 680px;
      margin: 0 auto;
    }
    .header {
      background: linear-gradient(135deg, ${questionnaire.settings.themeColor || '#4F46E5'}, #3B82F6);
      color: #FFFFFF;
      padding: 32px 24px;
      border-radius: 16px;
      margin-bottom: 24px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }
    .header h1 {
      margin: 0 0 8px 0;
      font-size: 28px;
    }
    .header p {
      margin: 0;
      opacity: 0.9;
      font-size: 15px;
    }
    .submit-btn {
      background-color: ${questionnaire.settings.themeColor || '#4F46E5'};
      color: white;
      border: none;
      padding: 14px 28px;
      font-size: 16px;
      font-weight: 600;
      border-radius: 10px;
      cursor: pointer;
      width: 100%;
      transition: background-color 0.2s ease;
    }
    .submit-btn:hover {
      opacity: 0.92;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${questionnaire.title}</h1>
      <p>${questionnaire.description}</p>
    </div>

    <form id="questionnaireForm" action="#" method="POST" onsubmit="event.preventDefault(); alert('Form submitted successfully!');">
${questionsHtml}

      <button type="submit" class="submit-btn">${questionnaire.settings.submitButtonText || 'Submit Responses'}</button>
    </form>
  </div>
</body>
</html>`;
}
