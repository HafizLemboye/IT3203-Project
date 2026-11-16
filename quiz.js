/*
 * IT 3203 Milestone #2: timed cybersecurity self-assessment.
 * Uses DOM APIs, a single form, and a data-driven answer key.
 * This is a client-side learning quiz, not a secure examination system.
 */
'use strict';

const QUIZ_SECONDS = 10 * 60;
const PASS_SCORE = 7;
const ANSWERS = [
  { id: 'q1', type: 'single', correct: 'confidentiality', answer: 'Confidentiality', explain: 'Confidentiality restricts information to authorized people.' },
  { id: 'q2', type: 'text', correct: 'authentication', answer: 'Authentication', explain: 'Authentication checks identity; authorization checks permissions.' },
  { id: 'q3', type: 'single', correct: 'parameterized', answer: 'Parameterized queries', explain: 'They separate user-supplied data from SQL instructions.' },
  { id: 'q4', type: 'multi', correct: ['update', 'parameterized', 'server-access'], answer: 'Update dependencies; use parameterized queries; check authorization on the server', explain: 'Never trust unvalidated input automatically.' },
  { id: 'q5', type: 'text', correct: 'privilege', answer: 'Privilege', explain: 'Least privilege grants only the permissions needed for a task.' },
  { id: 'q6', type: 'single', correct: 'xss', answer: 'Cross-site scripting (XSS)', explain: 'XSS can execute unwanted scripts in a visitor’s browser.' },
  { id: 'q7', type: 'single', correct: 'permissions', answer: 'Which resources and actions a user may access', explain: 'Authorization determines access rights.' },
  { id: 'q8', type: 'single', correct: 'phishing', answer: 'Phishing emails', explain: 'Phishing messages attempt to trick recipients into revealing information or granting access.' },
  { id: 'q9', type: 'multi', correct: ['backups', 'redundancy', 'response'], answer: 'Backups; redundancy; incident response planning', explain: 'These controls help services remain available or recover from disruptions.' },
  { id: 'q10', type: 'single', correct: 'distinct-factors', answer: 'Using more than one distinct type of identity evidence', explain: 'MFA combines different factor types instead of repeating one password.' }
];

const form = document.getElementById('quiz-form');
const results = document.getElementById('results');
const timer = document.getElementById('timer');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const resetButton = document.getElementById('reset-quiz');
let startTime;
let deadline;
let intervalId;
let finished = false;

// FormData automatically supports radios, text inputs, selects, and checkbox groups.
function getResponse(question, data) {
  if (question.type === 'multi') return data.getAll(question.id);
  return (data.get(question.id) || '').toString().trim();
}

function normalizeText(value) {
  return value.trim().toLocaleLowerCase().replace(/\s+/g, ' ');
}

function isCorrect(question, response) {
  if (question.type === 'multi') {
    return response.length === question.correct.length &&
      question.correct.every(value => response.includes(value));
  }
  if (question.type === 'text') return normalizeText(response) === question.correct;
  return response === question.correct;
}

function describeResponse(question, response) {
  if (Array.isArray(response)) {
    if (!response.length) return 'No answer';
    return response.map(value => {
      const option = form.querySelector(`[name="${question.id}"][value="${value}"]`);
      return option ? option.closest('label').textContent.trim() : value;
    }).join('; ');
  }
  if (!response) return 'No answer';
  if (question.type === 'text') return response;
  const option = form.querySelector(`[name="${question.id}"][value="${response}"]`);
  return option ? (option.closest('label')?.textContent.trim() || option.textContent.trim()) : response;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function updateProgress() {
  if (finished) return;
  const data = new FormData(form);
  const answered = ANSWERS.filter(q => {
    const response = getResponse(q, data);
    return Array.isArray(response) ? response.length > 0 : response !== '';
  }).length;
  progressText.textContent = `${answered} of ${ANSWERS.length} answered`;
  progressBar.style.width = `${answered / ANSWERS.length * 100}%`;
}

function tick() {
  if (finished) return;
  const remaining = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
  timer.textContent = formatTime(remaining);
  timer.classList.toggle('timer-warning', remaining <= 60);
  if (remaining === 0) gradeQuiz(true);
}

function gradeQuiz(timedOut = false) {
  if (finished) return; // Prevent duplicate submissions by click and timer.
  finished = true;
  window.clearInterval(intervalId);
  const secondsSpent = timedOut ? QUIZ_SECONDS : Math.min(QUIZ_SECONDS, Math.floor((performance.now() - startTime) / 1000));
  const data = new FormData(form);
  const reviews = ANSWERS.map((question, index) => {
    const response = getResponse(question, data);
    return { number: index + 1, question, response, correct: isCorrect(question, response) };
  });
  const score = reviews.filter(item => item.correct).length;
  const passed = score >= PASS_SCORE;

  // Assemble result markup using DOM nodes; user input is only inserted via textContent.
  results.replaceChildren();
  const heading = document.createElement('h2');
  heading.textContent = timedOut ? 'Time is up — quiz submitted' : 'Quiz results';
  results.append(heading);
  const summary = document.createElement('div');
  summary.className = `result-summary ${passed ? 'result-pass' : 'result-fail'}`;
  const verdict = document.createElement('strong');
  verdict.textContent = passed ? 'PASS' : 'FAIL';
  const scoreText = document.createElement('span');
  scoreText.textContent = `Score: ${score}/${ANSWERS.length} (${Math.round(score / ANSWERS.length * 100)}%)`;
  const timeText = document.createElement('span');
  timeText.textContent = `Time spent: ${formatTime(secondsSpent)}`;
  summary.append(verdict, scoreText, timeText);
  results.append(summary);
  const title = document.createElement('h3');
  title.textContent = 'Question-by-question feedback';
  results.append(title);

  reviews.forEach(item => {
    const row = document.createElement('article');
    row.className = `review-item ${item.correct ? 'review-correct' : 'review-incorrect'}`;
    const label = document.createElement('h4');
    label.textContent = `Question ${item.number}: ${item.correct ? 'Correct (+1 point)' : 'Incorrect (0 points)'}`;
    const yours = document.createElement('p');
    yours.textContent = `Your answer: ${describeResponse(item.question, item.response)}`;
    const expected = document.createElement('p');
    expected.textContent = `Correct answer: ${item.question.answer}`;
    const why = document.createElement('p');
    why.textContent = item.question.explain;
    row.append(label, yours, expected, why);
    results.append(row);
  });

  results.hidden = false;
  form.querySelectorAll('input, select').forEach(control => { control.disabled = true; });
  document.getElementById('submit-quiz').disabled = true;
  resetButton.disabled = false;
  results.focus();
  results.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function startQuiz() {
  window.clearInterval(intervalId);
  finished = false;
  form.reset();
  results.hidden = true;
  results.replaceChildren();
  form.querySelectorAll('input, select').forEach(control => { control.disabled = false; });
  document.getElementById('submit-quiz').disabled = false;
  timer.classList.remove('timer-warning');
  startTime = performance.now();
  deadline = startTime + QUIZ_SECONDS * 1000;
  tick();
  updateProgress();
  intervalId = window.setInterval(tick, 250);
}

form.addEventListener('input', updateProgress);
form.addEventListener('change', updateProgress);
form.addEventListener('submit', event => {
  event.preventDefault();
  // Check real elapsed time in case the browser delayed a timer callback.
  gradeQuiz(performance.now() >= deadline);
});
resetButton.addEventListener('click', () => {
  startQuiz();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
startQuiz();
