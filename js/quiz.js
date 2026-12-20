import {
  submitResult,
  downloadLocalResults,
  getLocalResults,
  getSavedProfile,
  saveProfile
} from './api.js';
import { CONFIG } from './config.js';
import { initLayout } from './layout.js';

initLayout('quiz');

const studentIdInput = document.getElementById('student-id');
const studentNameInput = document.getElementById('student-name');
const gradeTabsEl = document.getElementById('grade-tabs');
const subjectPillsEl = document.getElementById('subject-pills');
const searchInput = document.getElementById('test-search');
const catalogContainer = document.getElementById('catalog-container');
const localCountText = document.getElementById('local-count-text');

const setupWrapper = document.getElementById('setup-wrapper');
const quizSection = document.getElementById('quiz-section');
const quizForm = document.getElementById('quiz-form');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const resultSection = document.getElementById('result-section');

let testList = [];
let selectedGrade = CONFIG.DEFAULT_GRADE || '12';
let selectedSubject = 'all';
let searchQuery = '';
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

function getSubjectClass(subject) {
  if (subject === 'Toán') return 'subj-toan';
  if (subject === 'Hóa') return 'subj-hoa';
  if (subject === 'Sinh') return 'subj-sinh';
  return '';
}

function updateLocalCounter() {
  const sid = studentIdInput.value.trim();
  const all = getLocalResults();
  const mine = sid ? all.filter((r) => r.studentId === sid) : all;
  if (!all.length) {
    localCountText.textContent = 'Chưa có bài làm nào được lưu trên thiết bị này.';
  } else if (sid) {
    localCountText.textContent = `Mã HS ${sid}: đã lưu ${mine.length} lượt làm bài (tổng trên máy: ${all.length}).`;
  } else {
    localCountText.textContent = `Đã lưu ${all.length} bài làm trên thiết bị này.`;
  }
}

function getLatestAttemptMap(studentId) {
  const map = new Map();
  if (!studentId) return map;
  const rows = getLocalResults()
    .filter((r) => r.studentId === studentId)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  rows.forEach((r) => map.set(r.testId, r));
  return map;
}

function renderGradeTabs() {
  const tabs = [
    ...CONFIG.GRADES,
    { id: 'all', label: 'Tất cả khối' }
  ];

  gradeTabsEl.innerHTML = tabs
    .map((g) => {
      const count = g.id === 'all'
        ? testList.length
        : testList.filter((t) => String(t.grade) === String(g.id)).length;
      const isActive = selectedGrade === g.id;
      return `
        <button type="button" class="grade-tab ${isActive ? 'active' : ''}" data-grade="${g.id}">
          <span>${g.label}</span>
          ${g.badge ? `<span class="grade-priority-badge">${g.badge}</span>` : ''}
          <span style="font-size:12px; opacity:0.8;">(${count})</span>
        </button>`;
    })
    .join('');

  gradeTabsEl.querySelectorAll('.grade-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedGrade = btn.dataset.grade;
      renderGradeTabs();
      renderSubjectPills();
      renderCatalog();
    });
  });
}

function renderSubjectPills() {
  const inGrade = selectedGrade === 'all'
    ? testList
    : testList.filter((t) => String(t.grade) === String(selectedGrade));

  const subjects = ['all', ...CONFIG.SUBJECTS];

  subjectPillsEl.innerHTML = subjects
    .map((subj) => {
      const count = subj === 'all'
        ? inGrade.length
        : inGrade.filter((t) => t.subject === subj).length;
      const label = subj === 'all' ? 'Tất cả môn' : subj;
      const isActive = selectedSubject === subj;
      return `
        <button type="button" class="subject-pill ${isActive ? 'active' : ''}" data-subject="${subj}">
          <span>${label}</span>
          <span class="pill-count">${count}</span>
        </button>`;
    })
    .join('');

  subjectPillsEl.querySelectorAll('.subject-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSubject = btn.dataset.subject;
      renderSubjectPills();
      renderCatalog();
    });
  });
}

function renderCatalog() {
  const sid = studentIdInput.value.trim();
  const attemptMap = getLatestAttemptMap(sid);
  const q = searchQuery.trim().toLowerCase();

  const filtered = testList.filter((t) => {
    if (selectedGrade !== 'all' && String(t.grade) !== String(selectedGrade)) return false;
    if (selectedSubject !== 'all' && t.subject !== selectedSubject) return false;
    if (q) {
      const hay = `${t.title} ${t.chapter} ${t.testId} ${t.subject} lớp ${t.grade}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!filtered.length) {
    catalogContainer.innerHTML = `
      <div style="text-align:center; padding:32px 12px;" class="muted">
        Không tìm thấy đề kiểm tra nào phù hợp bộ lọc hiện tại.
      </div>`;
    return;
  }

  // Nhóm theo Khối + Môn + Chương (giữ đúng thứ tự ưu tiên Lớp 12 trước)
  const groups = new Map();
  filtered.forEach((t) => {
    const groupKey = `${t.grade}__${t.subject}__${t.chapter}`;
    if (!groups.has(groupKey)) {
      groups.set(groupKey, {
        grade: t.grade,
        subject: t.subject,
        chapter: t.chapter,
        items: []
      });
    }
    groups.get(groupKey).items.push(t);
  });

  let groupIdx = 0;
  catalogContainer.innerHTML = [...groups.values()]
    .map((g) => {
      const isOpen = groupIdx === 0 || Boolean(q);
      groupIdx += 1;
      const cardsHtml = g.items
        .map((t) => {
          const prev = attemptMap.get(t.testId);
          let statusHtml = '<span class="status-pill status-todo">Chưa làm</span>';
          let btnText = 'Làm bài →';
          let btnClass = 'btn-sm start-test-btn';
          if (prev) {
            const s10 = Number(prev.total) ? ((Number(prev.score) / Number(prev.total)) * 10).toFixed(1) : '0.0';
            statusHtml = `<span class="status-pill status-done">Đã làm • ${s10}/10</span>`;
            btnText = 'Làm lại →';
            btnClass = 'secondary btn-sm start-test-btn';
          }
          return `
            <article class="test-card">
              <div>
                <div class="test-card-top">
                  <span class="test-code">${t.testId}</span>
                  ${statusHtml}
                </div>
                <div class="test-card-title">${t.title}</div>
                <div class="test-meta">
                  <span>📝 ${t.questionsCount ?? '—'} câu</span>
                  <span>⏱ ${t.timeLimitMinutes ?? '—'} phút</span>
                  <span>📅 ${t.date}</span>
                </div>
              </div>
              <div class="test-card-footer">
                <button type="button" class="${btnClass}" data-testid="${t.testId}">${btnText}</button>
              </div>
            </article>`;
        })
        .join('');

      return `
        <details class="chapter-group" ${isOpen ? 'open' : ''}>
          <summary>
            <div class="chapter-title-wrap">
              <span class="chapter-chevron">▶</span>
              <span class="subj-tag ${getSubjectClass(g.subject)}">${g.subject} ${g.grade}</span>
              <span>${g.chapter}</span>
            </div>
            <span class="muted" style="font-size:12.5px; font-weight:500;">${g.items.length} đề</span>
          </summary>
          <div class="tests-grid">${cardsHtml}</div>
        </details>`;
    })
    .join('');

  catalogContainer.querySelectorAll('.start-test-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const testMeta = testList.find((t) => t.testId === btn.dataset.testid);
      if (testMeta) startQuiz(testMeta);
    });
  });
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
  clearInterval(timerInterval);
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

async function startQuiz(testMeta) {
  const studentId = studentIdInput.value.trim();
  const studentName = studentNameInput.value.trim();
  if (!studentId) {
    studentIdInput.classList.add('input-alert');
    studentIdInput.focus();
    alert('Vui lòng nhập Mã số học sinh ở khung phía trên trước khi làm bài.');
    return;
  }

  studentIdInput.classList.remove('input-alert');
  saveProfile(studentId, studentName);

  let loaded;
  try {
    const res = await fetch(`${testMeta.file}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    loaded = await res.json();
  } catch (err) {
    alert(`Không tải được nội dung đề "${testMeta.title}" (${testMeta.file}). Lỗi: ${err.message}`);
    return;
  }
  currentTest = { ...testMeta, ...loaded };

  document.getElementById('quiz-title').textContent =
    `[${currentTest.subject} ${currentTest.grade}] ${currentTest.title}`;
  document.getElementById('student-badge').textContent =
    `Mã HS: ${studentId}${studentName ? ' — ' + studentName : ''} • ${currentTest.chapter}`;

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

  submitBtn.disabled = false;
  document.getElementById('submit-status').textContent = 'Kiểm tra kỹ các câu trước khi nộp bài nhé.';
  setupWrapper.classList.add('hidden');
  resultSection.classList.add('hidden');
  quizSection.classList.remove('hidden');

  updateProgress();
  renderMath(quizForm);
  startTimer(currentTest.timeLimitMinutes);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function handleSubmit() {
  clearInterval(timerInterval);
  submitBtn.disabled = true;
  document.getElementById('submit-status').textContent = 'Đang lưu kết quả...';

  const studentId = studentIdInput.value.trim();
  const studentName = studentNameInput.value.trim();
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
    grade: String(currentTest.grade || ''),
    subject: currentTest.subject || '',
    chapter: currentTest.chapter || '',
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
          <div style="font-size:12.5px; color:#fce4e4; font-weight:600;">${currentTest.subject} ${currentTest.grade} • HOÀN THÀNH</div>
          <h2 style="margin:4px 0 4px; font-size:20px;">${currentTest.title}</h2>
          <div style="font-size:13.5px; color:rgba(255,255,255,0.85);">Đã lưu kết quả cho Mã HS <strong>${studentId}</strong></div>
        </div>
        <div style="text-align:right;">
          <div class="result-score-big">${scale10} <span style="font-size:16px; font-weight:500; color:rgba(255,255,255,0.85);">/ 10</span></div>
          <div style="font-size:13px; color:#fce4e4;">Đúng ${score}/${total} câu (${pct}%)</div>
        </div>
      </div>

      ${detailsHtml.join('')}

      <div class="row" style="margin-top: 16px;">
        <button id="result-export-btn" type="button">Xuất file kết quả (.json)</button>
        <button id="back-catalog-btn" type="button" class="secondary">Quay lại kho đề</button>
      </div>
    `;
    document.getElementById('result-export-btn').addEventListener('click', () => {
      downloadLocalResults(studentId);
    });
    document.getElementById('back-catalog-btn').addEventListener('click', () => {
      resultSection.classList.add('hidden');
      setupWrapper.classList.remove('hidden');
      updateLocalCounter();
      renderCatalog();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    renderMath(resultSection);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    submitBtn.disabled = false;
    document.getElementById('submit-status').textContent = 'Lỗi lưu kết quả, thử lại nhé.';
  }
}

quizForm.addEventListener('change', updateProgress);
submitBtn.addEventListener('click', handleSubmit);

cancelBtn.addEventListener('click', () => {
  if (!confirm('Thoát bài làm hiện tại? Kết quả chưa nộp sẽ không được lưu.')) return;
  clearInterval(timerInterval);
  quizSection.classList.add('hidden');
  setupWrapper.classList.remove('hidden');
});

document.getElementById('export-btn').addEventListener('click', () => {
  const sid = studentIdInput.value.trim();
  downloadLocalResults(sid);
});

studentIdInput.addEventListener('input', () => {
  studentIdInput.classList.remove('input-alert');
  saveProfile(studentIdInput.value.trim(), studentNameInput.value.trim());
  updateLocalCounter();
  renderCatalog();
});

studentNameInput.addEventListener('input', () => {
  saveProfile(studentIdInput.value.trim(), studentNameInput.value.trim());
});

searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value;
  renderCatalog();
});

function normalizeTestMeta(t) {
  return {
    ...t,
    grade: String(t.grade || '12'),
    subject: t.subject || 'Toán',
    chapter: t.chapter || 'Chủ đề chung'
  };
}

async function init() {
  const saved = getSavedProfile();
  if (saved.studentId) studentIdInput.value = saved.studentId;
  if (saved.studentName) studentNameInput.value = saved.studentName;
  updateLocalCounter();

  try {
    const res = await fetch(`./tests/index.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} — Không tìm thấy file ./tests/index.json`);
    }
    const raw = await res.json();
    if (!Array.isArray(raw)) {
      throw new Error('File tests/index.json không đúng định dạng mảng JSON [...].');
    }
    testList = raw.map(normalizeTestMeta);
    renderGradeTabs();
    renderSubjectPills();
    renderCatalog();
  } catch (err) {
    testList = [];
    renderGradeTabs();
    renderSubjectPills();
    catalogContainer.innerHTML = `
      <div class="card result-bad" style="box-shadow:none; margin:0;">
        <strong>Không tải được danh sách đề:</strong> ${err.message}
        <div class="muted" style="margin-top:6px;">
          Kiểm tra lại thư mục <code>tests/</code> và file <code>tests/index.json</code> đã được đẩy đầy đủ lên repo chưa.
        </div>
      </div>`;
    console.error('[SAMEE Quiz] Failed to load tests/index.json:', err);
  }
}

init();
