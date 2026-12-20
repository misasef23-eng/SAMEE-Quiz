import { submitResult, downloadLocalResults, getLocalResults } from './api.js';
import { initLayout } from './layout.js';

initLayout('quiz');

const testSelect = document.getElementById('test-select');
const startBtn = document.getElementById('start-btn');
const submitBtn = document.getElementById('submit-btn');
const setupWrapper = document.getElementById('setup-wrapper');
const quizSection = document.getElementById('quiz-section');
const quizForm = document.getElementById('quiz-form');
const resultSection = document.getElementById('result-section');
const localCountText = document.getElementById('local-count-text');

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

function updateLocalCounter() {
  const count = getLocalResults().length;
  localCountText.textContent = count
    ? `Đang lưu cục bộ ${count} bài làm trên trình duyệt này.`
    : 'Chưa có bài làm nào được lưu trên máy này.';
}

async function init() {
  updateLocalCounter();
  const res = await fetch('./tests/index.json');
  testList = await res.json();
  testSelect.innerHTML = testList
    .map((t, i) => `<option value="${i}">${t.title} (${t.date})</option>`)
    .join('');
}

// Tách hàm render theo type để sau này thêm 'true_false' và 'short_answer'
function renderQuestionInput(q) {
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

function updateProgress() {
  if (!currentTest) return;
  const total = currentTest.questions.length;
  const formData = new FormData(quizForm);
  let answered = 0;
  currentTest.questions.forEach((q) => {
    if (formData.get(`q_${q.id}`) !== null) answered += 1;
  });
  document.getElementById('progress-text').textContent = `${answered}/${total} câu`;
  document.getElementById('progress-fill').style.width = `${total ? (answered / total) * 100 : 0}%`;
}

function startTimer(minutes) {
  const timerEl = document.getElementById('timer');
  if (!minutes) {
    timerEl.classList.add('hidden');
    return;
  }
  timerEl.classList.remove('hidden');
  let seconds = minutes * 60;
  const tick = () => {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    timerEl.textContent = `⏱ ${m}:${s}`;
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
    <div class="card question-card" data-qid="${q.id}">
      <div>
        <strong>Câu ${idx + 1}:</strong>
        ${q.tag ? `<span class="badge">${q.tag}</span>` : ''}
      </div>
      <div style="margin: 10px 0 4px;">${q.question}</div>
      ${renderQuestionInput(q)}
    </div>`
    )
    .join('');

  quizForm.addEventListener('change', updateProgress);
  setupWrapper.classList.add('hidden');
  quizSection.classList.remove('hidden');
  updateProgress();
  renderMath(quizForm);
  startTimer(currentTest.timeLimitMinutes);
  window.scrollTo({ top: 0, behavior: 'smooth' });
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
      <div class="card ${isCorrect ? 'result-ok' : 'result-bad'}" style="box-shadow:none; padding:16px;">
        <strong>Câu ${idx + 1} (${isCorrect ? 'Đúng' : 'Sai'}):</strong> ${q.question}
        ${q.explanation ? `<div class="muted" style="margin-top:6px;"><em>Giải thích:</em> ${q.explanation}</div>` : ''}
      </div>`);
  });

  const total = currentTest.questions.length;
  const scale10 = total ? ((score / total) * 10).toFixed(1) : '0.0';
  const pct = total ? Math.round((score / total) * 100) : 0;

  const payload = {
    timestamp: new Date().toISOString(),
    studentId,
    studentName,
    testId: currentTest.testId,
    testTitle: currentTest.title,
    score,
    total,
    wrongTags: [...new Set(wrongTags)],
    answers
  };

  try {
    await submitResult(payload);
    quizSection.classList.add('hidden');
    resultSection.classList.remove('hidden');
    resultSection.innerHTML = `
      <div class="result-hero">
        <div>
          <div style="font-size:13px; color:#93c5fd; font-weight:600;">HOÀN THÀNH BÀI KIỂM TRA</div>
          <h2 style="margin:4px 0 4px; font-size:20px;">${currentTest.title}</h2>
          <div style="font-size:13.5px; color:#cbd5e1;">Đã lưu cục bộ cho Mã HS <strong>${studentId}</strong></div>
        </div>
        <div style="text-align:right;">
          <div class="result-score-big">${scale10} <span style="font-size:16px; font-weight:500; color:#cbd5e1;">/ 10</span></div>
          <div style="font-size:13px; color:#93c5fd;">Đúng ${score}/${total} câu (${pct}%)</div>
        </div>
      </div>

      ${detailsHtml.join('')}

      <div class="row" style="margin-top: 16px;">
        <button id="result-export-btn" type="button">Xuất file kết quả (.json)</button>
        <button type="button" class="secondary" onclick="location.reload()">Làm đề khác</button>
      </div>
    `;
    document.getElementById('result-export-btn').addEventListener('click', () => {
      downloadLocalResults(studentId);
    });
    renderMath(resultSection);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
