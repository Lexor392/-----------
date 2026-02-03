const quiz = document.querySelector('.quiz');
const steps = Array.from(document.querySelectorAll('.quiz-step'));
const selections = {};
const inputs = {};

const flows = {
  'Business owner': ['passport', 'nature', 'turnover', 'timeline', 'done'],
  'Senior professional': ['passport', 'nature', 'income', 'timeline', 'done'],
  Investor: ['passport', 'nature', 'income', 'timeline', 'done'],
  'Work permit': ['work-permit']
};

const setActiveStep = (stepKey) => {
  steps.forEach((step) => {
    step.classList.toggle('is-active', step.dataset.step === stepKey);
  });

  const active = steps.find((step) => step.dataset.step === stepKey);
  if (!active) {
    return;
  }

  const options = Array.from(active.querySelectorAll('.quiz-option'));
  options.forEach((btn) => {
    btn.classList.toggle('selected', selections[stepKey] === btn.dataset.value);
  });

  const fields = Array.from(active.querySelectorAll('.quiz-input'));
  fields.forEach((input) => {
    input.value = inputs[input.name] ?? '';
  });
};

const getActiveStepKey = () => {
  const active = steps.find((step) => step.classList.contains('is-active'));
  return active ? active.dataset.step : 'start';
};

const getFlow = () => flows[selections.start] || [];

const goTo = (stepKey) => {
  setActiveStep(stepKey);
};

const getNextStep = () => {
  const current = getActiveStepKey();
  if (current === 'start') {
    return getFlow()[0] || 'done';
  }

  const flow = getFlow();
  const index = flow.indexOf(current);
  if (index === -1) {
    return 'done';
  }
  return flow[index + 1] || 'done';
};

const getPrevStep = () => {
  const current = getActiveStepKey();
  if (current === 'start') {
    return 'start';
  }

  const flow = getFlow();
  const index = flow.indexOf(current);
  if (index <= 0) {
    return 'start';
  }
  return flow[index - 1];
};

const validateStep = (stepKey) => {
  const step = steps.find((item) => item.dataset.step === stepKey);
  if (!step) {
    return true;
  }

  const option = step.querySelector('.quiz-option');
  if (option) {
    return Boolean(selections[stepKey]);
  }

  const fields = Array.from(step.querySelectorAll('.quiz-input'));
  if (fields.length === 0) {
    return true;
  }

  return fields.every((input) => input.value.trim().length > 0);
};

const updateSummary = () => {
  const summary = document.querySelector('[data-step="done"] .quiz-summary');
  if (!summary) {
    return;
  }

  const answers = [];
  if (selections.start) {
    answers.push(`Occupation: ${selections.start}`);
  }
  if (inputs.nationality || inputs.phone || inputs.email) {
    answers.push(`Passport: ${inputs.nationality || '-'}, ${inputs.phone || '-'}, ${inputs.email || '-'}`);
  }
  if (inputs.business_nature) {
    answers.push(`Business: ${inputs.business_nature}`);
  }
  if (selections.turnover) {
    answers.push(`Turnover: ${selections.turnover}`);
  }
  if (selections.income) {
    answers.push(`Income: ${selections.income}`);
  }
  if (selections.timeline) {
    answers.push(`Timeline: ${selections.timeline}`);
  }

  summary.textContent = answers.length ? `Your answers: ${answers.join(' | ')}` : 'Your answers were saved.';
};

quiz.addEventListener('input', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) {
    return;
  }

  inputs[target.name] = target.value;
});

quiz.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }

  if (target.classList.contains('quiz-option')) {
    const step = target.closest('.quiz-step');
    if (!step) {
      return;
    }

    const stepKey = step.dataset.step;
    selections[stepKey] = target.dataset.value;

    const options = step.querySelectorAll('.quiz-option');
    options.forEach((btn) => btn.classList.remove('selected'));
    target.classList.add('selected');
    return;
  }

  if (target.classList.contains('quiz-next')) {
    const current = getActiveStepKey();
    if (!validateStep(current)) {
      alert('Please fill all fields or select an option to continue.');
      return;
    }

    if (current === 'start') {
      if (!selections.start) {
        alert('Please select an option to continue.');
        return;
      }
      const first = getFlow()[0] || 'done';
      goTo(first);
      return;
    }

    goTo(getNextStep());
    return;
  }

  if (target.classList.contains('quiz-prev')) {
    goTo(getPrevStep());
    return;
  }

  if (target.classList.contains('quiz-submit')) {
    const current = getActiveStepKey();
    if (!validateStep(current)) {
      alert('Please fill all fields or select an option to continue.');
      return;
    }
    updateSummary();
    goTo('done');
    return;
  }

  if (target.classList.contains('quiz-restart')) {
    Object.keys(selections).forEach((key) => delete selections[key]);
    Object.keys(inputs).forEach((key) => delete inputs[key]);
    steps.forEach((step) => {
      step.querySelectorAll('.quiz-option').forEach((btn) => btn.classList.remove('selected'));
      step.querySelectorAll('.quiz-input').forEach((input) => {
        input.value = '';
      });
    });
    goTo('start');
  }
});

setActiveStep('start');
