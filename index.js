// Находим форму квиза
const quiz = document.querySelector('.quiz');
// Собираем все шаги (экраны) квиза
const steps = Array.from(document.querySelectorAll('.quiz-step'));
// Здесь храним выбранные варианты по шагам
const selections = {};
// Здесь храним значения текстовых полей
const inputs = {};

// Описываем «потоки» прохождения в зависимости от первого выбора
const flows = {
  // Если выбрали Business owner, идем по этим шагам
  'Business owner': ['passport', 'nature', 'turnover', 'timeline', 'done'],
  // Если выбрали Senior professional, идем по этим шагам
  'Senior professional': ['passport', 'nature', 'income', 'timeline', 'done'],
  // Если выбрали Investor, идем по этим шагам
  Investor: ['passport', 'nature', 'income', 'timeline', 'done'],
  // Если выбрали Work permit, сразу показываем финал
  'Work permit': ['work-permit']
};

// Показываем нужный шаг и восстанавливаем сохраненные ответы
const setActiveStep = (stepKey) => {
  // Переключаем класс активности у всех шагов
  steps.forEach((step) => {
    step.classList.toggle('is-active', step.dataset.step === stepKey);
  });

  // Находим активный шаг
  const active = steps.find((step) => step.dataset.step === stepKey);
  if (!active) {
    return;
  }

  // Подсвечиваем выбранный вариант на активном шаге (если есть)
  const options = Array.from(active.querySelectorAll('.quiz-option'));
  options.forEach((btn) => {
    btn.classList.toggle('selected', selections[stepKey] === btn.dataset.value);
  });

  // Восстанавливаем значения в текстовых полях (если они есть)
  const fields = Array.from(active.querySelectorAll('.quiz-input'));
  fields.forEach((input) => {
    input.value = inputs[input.name] ?? '';
  });
};

// Узнаем, какой шаг сейчас открыт
const getActiveStepKey = () => {
  const active = steps.find((step) => step.classList.contains('is-active'));
  return active ? active.dataset.step : 'start';
};

// Получаем нужный поток шагов по первому выбору
const getFlow = () => flows[selections.start] || [];

// Переходим к нужному шагу
const goTo = (stepKey) => {
  setActiveStep(stepKey);
};

// Определяем следующий шаг в рамках выбранного потока
const getNextStep = () => {
  const current = getActiveStepKey();
  // Если мы на старте — идем к первому шагу потока
  if (current === 'start') {
    return getFlow()[0] || 'done';
  }

  // Ищем текущий шаг внутри потока
  const flow = getFlow();
  const index = flow.indexOf(current);
  // Если не нашли — просто ведем в финал
  if (index === -1) {
    return 'done';
  }
  // Иначе берем следующий шаг в списке
  return flow[index + 1] || 'done';
};

// Определяем предыдущий шаг в рамках потока
const getPrevStep = () => {
  const current = getActiveStepKey();
  // Если мы на старте — дальше назад некуда
  if (current === 'start') {
    return 'start';
  }

  // Ищем текущий шаг внутри потока
  const flow = getFlow();
  const index = flow.indexOf(current);
  // Если это первый шаг потока — возвращаемся на старт
  if (index <= 0) {
    return 'start';
  }
  // Иначе берем предыдущий шаг
  return flow[index - 1];
};

// Проверяем, заполнен ли текущий шаг
const validateStep = (stepKey) => {
  const step = steps.find((item) => item.dataset.step === stepKey);
  if (!step) {
    return true;
  }

  // Если на шаге есть кнопки-варианты, проверяем выбор
  const option = step.querySelector('.quiz-option');
  if (option) {
    return Boolean(selections[stepKey]);
  }

  // Если есть текстовые поля — проверяем, что все заполнены
  const fields = Array.from(step.querySelectorAll('.quiz-input'));
  if (fields.length === 0) {
    return true;
  }

  return fields.every((input) => input.value.trim().length > 0);
};

// Формируем текстовый итог для финального экрана
const updateSummary = () => {
  const summary = document.querySelector('[data-step="done"] .quiz-summary');
  if (!summary) {
    return;
  }

  // Собираем ответы в читаемую строку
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

// Сохраняем значения текстовых полей при вводе
quiz.addEventListener('input', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) {
    return;
  }

  inputs[target.name] = target.value;
});

// Ловим клики по кнопкам внутри формы
quiz.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }

  // Если кликнули по варианту ответа
  if (target.classList.contains('quiz-option')) {
    const step = target.closest('.quiz-step');
    if (!step) {
      return;
    }

    // Сохраняем выбор для текущего шага
    const stepKey = step.dataset.step;
    selections[stepKey] = target.dataset.value;

    // Подсвечиваем выбранный вариант
    const options = step.querySelectorAll('.quiz-option');
    options.forEach((btn) => btn.classList.remove('selected'));
    target.classList.add('selected');
    return;
  }

  // Кнопка «Далее»
  if (target.classList.contains('quiz-next')) {
    const current = getActiveStepKey();
    // Проверяем, заполнен ли шаг
    if (!validateStep(current)) {
      alert('Please fill all fields or select an option to continue.');
      return;
    }

    // Особая логика для первого шага
    if (current === 'start') {
      if (!selections.start) {
        alert('Please select an option to continue.');
        return;
      }
      const first = getFlow()[0] || 'done';
      goTo(first);
      return;
    }

    // Обычный переход вперед
    goTo(getNextStep());
    return;
  }

  // Кнопка «Назад»
  if (target.classList.contains('quiz-prev')) {
    goTo(getPrevStep());
    return;
  }

  // Кнопка «Готово» на последнем вопросе
  if (target.classList.contains('quiz-submit')) {
    const current = getActiveStepKey();
    // Проверяем, заполнен ли шаг
    if (!validateStep(current)) {
      alert('Please fill all fields or select an option to continue.');
      return;
    }
    // Обновляем финальный текст и переходим на «Thanks»
    updateSummary();
    goTo('done');
    return;
  }

  // Кнопка «Пройти еще раз»
  if (target.classList.contains('quiz-restart')) {
    // Очищаем сохраненные ответы
    Object.keys(selections).forEach((key) => delete selections[key]);
    Object.keys(inputs).forEach((key) => delete inputs[key]);
    // Сбрасываем подсветку и значения полей
    steps.forEach((step) => {
      step.querySelectorAll('.quiz-option').forEach((btn) => btn.classList.remove('selected'));
      step.querySelectorAll('.quiz-input').forEach((input) => {
        input.value = '';
      });
    });
    // Возвращаемся на старт
    goTo('start');
  }
});

// При загрузке показываем первый экран
setActiveStep('start');
