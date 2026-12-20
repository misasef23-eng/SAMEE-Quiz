import { submitResult, downloadLocalResults } from './api.js';

const testSelect = document.getElementById('test-select');
const startBtn = document.getElementById('start-btn');
const submitBtn = document.getElementById('submit-btn');
const setupCard = document.getElementById('setup-card');
const quizSection = document.getElementById('quiz-section');
const quizForm = document.getElementById('quiz-form');
const resultSection = document.getElementById('result-section');

let testList = [];
let currentTest = null;
let timerInterval = null;

function renderMath(el) {
  if (window.renderMathInElement) {
    window.renderMathInElement(el, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ]
    });
  }
}

async function init() {
  const res = await fetch('./tests/index.json');
  testList = await res.json();
  testSelect.innerHTML = testList
    .map((t, i) => `<option value="${i}">${t.title} (${t.date})</option>`)
    .join('');
}

// Tách hàm render theo type để sau này thêm 'true_false' và 'short_answer'
function renderQuestionInput(q, index) {
  if (q.type === 'mcq') {
    const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
    return q.options
      .map(
        (opt, i) => `
      <label class="option">
        <input type="radio" name="q_${q.id}" value="${i}" />
        <span><strong>${labels[i]}.</strong> ${opt}</span>
      </label>`
      )
      .join('');
  }
  return `<p class="muted">Loại câu hỏi "${q.type}" sẽ được hỗ trợ ở bản cập nhật sau.</p>`;
}

function gradeQuestion(q, formData) {
  if (q.type === 'mcq') {
    const raw = formData.get(`q_${q.id}`);
    const picked = raw === null ? null : Number(raw);
    return { isCorrect: picked === q.answer, value: picked };
  }
  return { isCorrect: false, value: null };
}

function startTimer(minutes) {
  if (!minutes) return;
  let seconds = minutes * 60;
  const timerEl = document.getElementById('timer');
  const tick = () => {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    timerEl.textContent = `${m}:${s}`;
    if (seconds <= 0) {
      clearInterval(timerInterval);
      handleSubmit();
    }
    seconds -= 1;
  };
  tick();
  timerInterval = setInterval(tick, 1000);
}

startBtn.addEventListener('click', async () => {
  const studentId = document.getElementById('student-id').value.trim();
  const studentName = document.getElementById('student-name').value.trim();
  if (!studentId) {
    alert('Vui lòng nhập Mã số học sinh.');
    return;
  }

  const chosen = testList[Number(testSelect.value)];
  const res = await fetch(chosen.file);
  currentTest = await res.json();

  document.getElementById('quiz-title').textContent = currentTest.title;
  document.getElementById('student-badge').textContent =
    `Mã HS: ${studentId}${studentName ? ' — ' + studentName : ''}`;

  quizForm.innerHTML = currentTest.questions
    .map(
      (q, idx) => `
    <div class="card" data-qid="${q.id}">
      <div>
        <strong>Câu ${idx + 1}:</strong>
        ${q.tag ? `<span class="badge">${q.tag}</span>` : ''}
      </div>
      <div style="margin: 8px 0;">${q.question}</div>
      ${renderQuestionInput(q, idx)}
    </div>`
    )
    .join('');

  setupCard.classList.add('hidden');
  quizSection.classList.remove('hidden');
  renderMath(quizForm);
  startTimer(currentTest.timeLimitMinutes);
});

async function handleSubmit() {
  clearInterval(timerInterval);
  submitBtn.disabled = true;
  document.getElementById('submit-status').textContent = 'Đang lưu kết quả...';

  const studentId = document.getElementById('student-id').value.trim();
  const studentName = document.getElementById('student-name').value.trim();
  const formData = new FormData(quizForm);

  let score = 0;
  const wrongTags = [];
  const answers = {};
  const detailsHtml = [];

  currentTest.questions.forEach((q, idx) => {
    const { isCorrect, value } = gradeQuestion(q, formData);
    answers[q.id] = value;
    if (isCorrect) {
      score += 1;
    } else if (q.tag) {
      wrongTags.push(q.tag);
    }
    detailsHtml.push(`
      <div class="card ${isCorrect ? 'result-ok' : 'result-bad'}">
        <strong>Câu ${idx + 1} (${isCorrect ? 'Đúng' : 'Sai'}):</strong> ${q.question}
        ${q.explanation ? `<div class="muted" style="margin-top:6px;"><em>Giải thích:</em> ${q.explanation}</div>` : ''}
      </div>`);
  });

  const payload = {
    timestamp: new Date().toISOString(),
    studentId,
    studentName,
    testId: currentTest.testId,
    testTitle: currentTest.title,
    score,
    total: currentTest.questions.length,
    wrongTags: [...new Set(wrongTags)],
    answers
  };

  try {
    await submitResult(payload);
    quizSection.classList.add('hidden');
    resultSection.classList.remove('hidden');
    resultSection.innerHTML = `
      <h2 style="margin-top:0;">Kết quả: ${score} / ${currentTest.questions.length}</h2>
      <p class="muted">Đã lưu kết quả cho mã HS <strong>${studentId}</strong>.</p>
      ${detailsHtml.join('')}
      <button onclick="location.reload()">Làm đề khác</button>
    `;
    renderMath(resultSection);
  } catch (err) {
    submitBtn.disabled = false;
    document.getElementById('submit-status').textContent = 'Lỗi lưu kết quả, thử lại nhé.';
  }
}

submitBtn.addEventListener('click', handleSubmit);

document.getElementById('export-btn').addEventListener('click', () => {
  const sid = document.getElementById('student-id').value.trim();
  downloadLocalResults(sid);
});

init();
