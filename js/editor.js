import { setUserRole } from './api.js';
import { initLayout } from './layout.js';

initLayout('editor');

const DRAFT_KEY = 'samee_quiz_editor_draft_v1';
const LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

const SUBJECT_META = {
  'Toán': { code: 'TOAN', slug: 'toan' },
  'Hóa': { code: 'HOA', slug: 'hoa' },
  'Sinh': { code: 'SINH', slug: 'sinh' }
};

const metaGrade = document.getElementById('meta-grade');
const metaSubject = document.getElementById('meta-subject');
const metaDate = document.getElementById('meta-date');
const metaChapter = document.getElementById('meta-chapter');
const metaTitle = document.getElementById('meta-title');
const metaTestId = document.getElementById('meta-testid');
const metaTime = document.getElementById('meta-time');
const metaFilePath = document.getElementById('meta-filepath');
const chapterSuggestions = document.getElementById('chapter-suggestions');
const loadExistingSelect = document.getElementById('load-existing-select');
const importTestBtn = document.getElementById('import-test-btn');
const importTestFile = document.getElementById('import-test-file');
const resetEditorBtn = document.getElementById('reset-editor-btn');

const quickPasteInput = document.getElementById('quick-paste-input');
const parseReplaceBtn = document.getElementById('parse-replace-btn');
const parseAppendBtn = document.getElementById('parse-append-btn');
const fillSampleBtn = document.getElementById('fill-sample-btn');
const parseStatus = document.getElementById('parse-status');

const questionsListEl = document.getElementById('questions-editor-list');
const qCountBadge = document.getElementById('q-count-badge');
const addQuestionBtn = document.getElementById('add-question-btn');
const addQuestionBottomBtn = document.getElementById('add-question-bottom-btn');

const indexSyncStatus = document.getElementById('index-sync-status');
const deployHint = document.getElementById('deploy-hint');
const downloadBothBtn = document.getElementById('download-both-btn');
const downloadTestBtn = document.getElementById('download-test-btn');
const downloadIndexBtn = document.getElementById('download-index-btn');
const jsonPreviewTabs = document.getElementById('json-preview-tabs');
const jsonPreviewCode = document.getElementById('json-preview-code');
const copyJsonBtn = document.getElementById('copy-json-btn');
const switchToTeacherBtn = document.getElementById('switch-to-teacher-btn');

let existingIndex = [];
let manualTestId = false;
let manualFilePath = false;
let activeJsonTab = 'test';

let state = {
  grade: '12',
  subject: 'Toán',
  date: new Date().toISOString().slice(0, 10),
  chapter: '',
  title: '',
  testId: '',
  timeLimitMinutes: 15,
  file: '',
  questions: []
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderMath(el) {
  if (!el || !window.renderMathInElement) return;
  window.renderMathInElement(el, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false }
    ],
    throwOnError: false
  });
}

function slugify(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function extractNumber(text, keywordRegex) {
  const m = String(text || '').match(keywordRegex);
  return m ? Number(m[1]) : null;
}

function autoSuggestIds() {
  const subj = SUBJECT_META[state.subject] || { code: 'TEST', slug: slugify(state.subject) || 'mon' };
  const chapNum = extractNumber(state.chapter, /(?:chương|chuong|chủ đề|chu de)\s*(\d+)/i);
  const lessonNum = extractNumber(state.title, /(?:buổi|buoi|bài|bai|đề|de)\s*(\d+)/i);

  const cCode = chapNum !== null ? `C${chapNum}` : 'C1';
  const bCode = lessonNum !== null ? `B${String(lessonNum).padStart(2, '0')}` : `B${state.date.slice(5).replace('-', '')}`;

  const cSlug = chapNum !== null ? `chuong-${chapNum}` : (slugify(state.chapter).slice(0, 20) || 'chuong-1');
  const bSlug = lessonNum !== null
    ? `buoi-${String(lessonNum).padStart(2, '0')}`
    : (slugify(state.title).slice(0, 28) || `de-${state.date}`);

  if (!manualTestId) {
    state.testId = `${subj.code}${state.grade}-${cCode}-${bCode}`;
    metaTestId.value = state.testId;
  }
  if (!manualFilePath) {
    state.file = `./tests/lop-${state.grade}/${subj.slug}/${cSlug}-${bSlug}.json`;
    metaFilePath.value = state.file;
  }
}

function createEmptyQuestion() {
  return {
    type: 'mcq',
    tag: '',
    question: '',
    options: ['', '', '', ''],
    answer: 0,
    explanation: ''
  };
}

function saveDraft() {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ state, manualTestId, manualFilePath }));
  } catch {
    // Ignore storage quota errors
  }
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.state) {
      state = { ...state, ...parsed.state };
      manualTestId = Boolean(parsed.manualTestId);
      manualFilePath = Boolean(parsed.manualFilePath);
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function syncMetaInputsFromState() {
  metaGrade.value = state.grade || '12';
  metaSubject.value = state.subject || 'Toán';
  metaDate.value = state.date || new Date().toISOString().slice(0, 10);
  metaChapter.value = state.chapter || '';
  metaTitle.value = state.title || '';
  metaTestId.value = state.testId || '';
  metaTime.value = state.timeLimitMinutes || 15;
  metaFilePath.value = state.file || '';
}

function updateChapterSuggestions() {
  const chapters = [...new Set(
    existingIndex
      .filter((t) => String(t.grade) === String(state.grade) && t.subject === state.subject)
      .map((t) => t.chapter)
      .filter(Boolean)
  )];
  chapterSuggestions.innerHTML = chapters.map((c) => `<option value="${escapeHtml(c)}"></option>`).join('');
}

// ===== QUICK PASTE PARSER =====
function parseQuickPaste(rawText) {
  const lines = String(rawText || '').replace(/\r\n?/g, '\n').split('\n');
  const parsed = [];
  let current = null;
  let section = 'question';
  let lastOptIdx = -1;

  const flush = () => {
    if (!current) return;
    current.question = current.question.trim();
    current.tag = current.tag.trim();
    current.explanation = current.explanation.trim();
    current.options = current.options.map((o) => o.trim());
    while (current.options.length < 4) current.options.push('');
    if (current.answer < 0 || current.answer >= current.options.length) current.answer = 0;
    if (current.question || current.options.some(Boolean)) {
      parsed.push(current);
    }
    current = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // 1. Bắt đầu câu mới: "Câu 1 [Tag]: ..." hoặc "Câu 1. ..." hoặc "1) ..."
    const qMatch =
      line.match(/^(?:Câu|Bài)\s*\d+\s*(?:\[([^\]]+)\])?\s*[:.)\-]?\s*(.*)$/i) ||
      line.match(/^\d+\s*[.)]\s+(?:\[([^\]]+)\])?\s*(.*)$/);

    if (qMatch) {
      flush();
      current = {
        type: 'mcq',
        tag: qMatch[1] || '',
        question: qMatch[2] || '',
        options: [],
        answer: 0,
        explanation: ''
      };
      section = 'question';
      lastOptIdx = -1;
      continue;
    }

    if (!current) {
      current = {
        type: 'mcq',
        tag: '',
        question: line,
        options: [],
        answer: 0,
        explanation: ''
      };
      section = 'question';
      continue;
    }

    // 2. Dòng chuyên đề / tag riêng
    const tagMatch = line.match(/^(?:Tag|Chuyên đề|Chủ đề)\s*:\s*(.+)$/i);
    if (tagMatch) {
      current.tag = tagMatch[1].trim();
      continue;
    }

    // 3. Dòng đáp án riêng: "Đáp án: B" hoặc "ĐA: C"
    const ansMatch = line.match(/^(?:Đáp án|ĐA|Answer)\s*:\s*([A-F])\b/i);
    if (ansMatch) {
      const idx = LABELS.indexOf(ansMatch[1].toUpperCase());
      if (idx !== -1) current.answer = idx;
      continue;
    }

    // 4. Dòng giải thích: "Giải thích: ..." hoặc "Lời giải: ..." hoặc "> ..."
    const expMatch =
      line.match(/^(?:Giải thích|Lời giải|Hướng dẫn|HD|GT)\s*:\s*(.*)$/i) ||
      line.match(/^>\s*(.*)$/);
    if (expMatch) {
      current.explanation = current.explanation
        ? `${current.explanation}\n${expMatch[1]}`
        : expMatch[1];
      section = 'explanation';
      continue;
    }

    // 5. Dòng lựa chọn: "*A. ..." hoặc "A. ..." hoặc "B) ..."
    const optMatch = line.match(/^(\*)?\s*([A-F])\s*[.)]\s*(.+)$/i);
    if (optMatch) {
      const isCorrect = Boolean(optMatch[1]);
      const letterIdx = LABELS.indexOf(optMatch[2].toUpperCase());
      const optText = optMatch[3].trim();
      if (letterIdx !== -1) {
        while (current.options.length <= letterIdx) current.options.push('');
        current.options[letterIdx] = optText;
        if (isCorrect) current.answer = letterIdx;
        lastOptIdx = letterIdx;
        section = 'option';
        continue;
      }
    }

    // 6. Dòng nối tiếp của phần đang đọc
    if (section === 'question') {
      current.question = current.question ? `${current.question}\n${line}` : line;
    } else if (section === 'option' && lastOptIdx >= 0) {
      current.options[lastOptIdx] = `${current.options[lastOptIdx]} ${line}`.trim();
    } else if (section === 'explanation') {
      current.explanation = current.explanation ? `${current.explanation}\n${line}` : line;
    }
  }

  flush();
  return parsed;
}

// ===== BUILD JSON OUTPUTS =====
function buildTestJsonObject() {
  return {
    testId: (state.testId || 'TEST-01').trim(),
    grade: String(state.grade || '12'),
    subject: state.subject || 'Toán',
    chapter: (state.chapter || 'Chương 1').trim(),
    title: (state.title || 'Đề kiểm tra mới').trim(),
    date: state.date || new Date().toISOString().slice(0, 10),
    timeLimitMinutes: Math.max(1, Number(state.timeLimitMinutes) || 15),
    questions: state.questions.map((q, idx) => ({
      id: `q${idx + 1}`,
      type: 'mcq',
      tag: (q.tag || '').trim(),
      question: (q.question || '').trim(),
      options: q.options.map((o) => o.trim()),
      answer: Number(q.answer) || 0,
      explanation: (q.explanation || '').trim()
    }))
  };
}

function buildUpdatedIndexArray() {
  const testObj = buildTestJsonObject();
  const normalizedFile = (state.file || `./tests/lop-${testObj.grade}/toan/${slugify(testObj.testId)}.json`).trim();
  const entry = {
    testId: testObj.testId,
    grade: testObj.grade,
    subject: testObj.subject,
    chapter: testObj.chapter,
    title: testObj.title,
    date: testObj.date,
    questionsCount: testObj.questions.length,
    timeLimitMinutes: testObj.timeLimitMinutes,
    file: normalizedFile.startsWith('./') ? normalizedFile : `./${normalizedFile.replace(/^\/+/, '')}`
  };

  const next = existingIndex.map((item) => ({ ...item }));
  const existPos = next.findIndex((item) => item.testId === entry.testId);
  if (existPos >= 0) {
    next[existPos] = entry;
  } else {
    next.push(entry);
  }
  return next;
}

function getTestFilename() {
  const clean = (state.file || '').replace(/^\.\//, '').trim();
  const parts = clean.split('/').filter(Boolean);
  return parts.length ? parts[parts.length - 1] : `${slugify(state.testId || 'de-moi')}.json`;
}

function updateOutputsUI() {
  qCountBadge.textContent = `${state.questions.length} câu`;

  const testObj = buildTestJsonObject();
  const nextIndex = buildUpdatedIndexArray();
  const relPath = (state.file || '').replace(/^\.\//, '');
  const existed = existingIndex.some((t) => t.testId === testObj.testId);

  deployHint.innerHTML = `
    <div><strong>Cách cập nhật lên repo (2 bước):</strong></div>
    <ol style="margin: 6px 0 0; padding-left: 18px;">
      <li>Thả file <code>${escapeHtml(getTestFilename())}</code> vào đúng đường dẫn <code>${escapeHtml(relPath)}</code></li>
      <li>Ghi đè file <code>index.json</code> vào <code>tests/index.json</code> (${existed ? 'đã tự cập nhật đề cũ' : `đã tự nối thêm, tổng ${nextIndex.length} đề`}) rồi commit &amp; push.</li>
    </ol>
  `;

  jsonPreviewCode.textContent =
    activeJsonTab === 'test'
      ? JSON.stringify(testObj, null, 2)
      : JSON.stringify(nextIndex, null, 2);

  saveDraft();
}

// ===== LIVE KATEX PREVIEW FOR A SINGLE QUESTION =====
function updateQuestionPreview(cardEl, q, idx) {
  const previewEl = cardEl.querySelector('.q-live-preview');
  if (!previewEl) return;

  const optsHtml = q.options
    .map((opt, oi) => {
      const isAns = oi === Number(q.answer);
      return `
        <div class="preview-opt ${isAns ? 'is-answer' : ''}">
          <strong>${LABELS[oi]}.</strong>
          <span>${opt ? escapeHtml(opt).replace(/\n/g, '<br>') : '<em class="muted">Trống</em>'}</span>
        </div>`;
    })
    .join('');

  previewEl.innerHTML = `
    <div class="preview-header">
      <strong>Câu ${idx + 1}</strong>
      ${q.tag ? `<span class="badge">${escapeHtml(q.tag)}</span>` : ''}
    </div>
    <div class="preview-question">${q.question ? escapeHtml(q.question).replace(/\n/g, '<br>') : '<em class="muted">Nhập nội dung câu hỏi để xem trước công thức...</em>'}</div>
    <div class="preview-options">${optsHtml}</div>
    ${q.explanation ? `<div class="preview-exp"><strong>Giải thích:</strong> ${escapeHtml(q.explanation).replace(/\n/g, '<br>')}</div>` : ''}
  `;

  renderMath(previewEl);
}

// ===== RENDER ALL QUESTION CARDS =====
function renderQuestionsList() {
  if (!state.questions.length) {
    questionsListEl.innerHTML = `
      <div class="muted" style="text-align:center; padding: 24px 12px; border: 1px dashed var(--border-strong); border-radius: 12px;">
        Chưa có câu hỏi nào. Hãy dán đề ở Cách 1 hoặc bấm <strong>+ Thêm câu hỏi</strong> để bắt đầu.
      </div>`;
    updateOutputsUI();
    return;
  }

  questionsListEl.innerHTML = state.questions
    .map((q, idx) => {
      const optionsInputs = q.options
        .map(
          (opt, oi) => `
          <div class="editor-opt-row">
            <label class="editor-ans-radio" title="Đánh dấu đáp án đúng">
              <input type="radio" name="ans_${idx}" value="${oi}" ${Number(q.answer) === oi ? 'checked' : ''} />
              <span>${LABELS[oi]}</span>
            </label>
            <input type="text" class="opt-input" data-oi="${oi}" value="${escapeHtml(opt)}" placeholder="Nội dung đáp án ${LABELS[oi]} (hỗ trợ $LaTeX$)" />
          </div>`
        )
        .join('');

      return `
        <div class="editor-q-card" data-qidx="${idx}">
          <div class="editor-q-toolbar">
            <div class="row">
              <strong>Câu ${idx + 1}</strong>
              <input type="text" class="tag-input" value="${escapeHtml(q.tag)}" placeholder="Chuyên đề (vd: Đạo hàm, Ester...)" style="width: 220px; padding: 6px 10px; font-size: 13px;" />
            </div>
            <div class="row">
              <button type="button" class="secondary btn-sm move-up-btn" ${idx === 0 ? 'disabled' : ''} title="Đưa lên">↑</button>
              <button type="button" class="secondary btn-sm move-down-btn" ${idx === state.questions.length - 1 ? 'disabled' : ''} title="Đưa xuống">↓</button>
              <button type="button" class="danger btn-sm del-q-btn">Xóa</button>
            </div>
          </div>

          <div class="editor-split">
            <div class="editor-form-col">
              <label>Nội dung câu hỏi (gõ công thức 1 dấu <code>\</code>, vd <code>$\frac{1}{2}$</code>)</label>
              <textarea class="q-text-input" rows="3" placeholder="Nhập đề bài câu ${idx + 1}...">${escapeHtml(q.question)}</textarea>

              <label style="margin-top: 10px;">Các đáp án (chọn nút tròn trước đáp án đúng)</label>
              <div class="editor-opts-wrap">${optionsInputs}</div>

              <label style="margin-top: 10px;">Giải thích (hiển thị sau khi học sinh nộp bài)</label>
              <textarea class="exp-input" rows="2" placeholder="Nhập lời giải ngắn gọn...">${escapeHtml(q.explanation)}</textarea>
            </div>

            <div class="editor-preview-col">
              <div class="preview-label">Xem trước (KaTeX)</div>
              <div class="q-live-preview"></div>
            </div>
          </div>
        </div>`;
    })
    .join('');

  questionsListEl.querySelectorAll('.editor-q-card').forEach((cardEl) => {
    const idx = Number(cardEl.dataset.qidx);
    const q = state.questions[idx];

    updateQuestionPreview(cardEl, q, idx);

    cardEl.querySelector('.tag-input').addEventListener('input', (e) => {
      q.tag = e.target.value;
      updateQuestionPreview(cardEl, q, idx);
      updateOutputsUI();
    });

    cardEl.querySelector('.q-text-input').addEventListener('input', (e) => {
      q.question = e.target.value;
      updateQuestionPreview(cardEl, q, idx);
      updateOutputsUI();
    });

    cardEl.querySelector('.exp-input').addEventListener('input', (e) => {
      q.explanation = e.target.value;
      updateQuestionPreview(cardEl, q, idx);
      updateOutputsUI();
    });

    cardEl.querySelectorAll('.opt-input').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        q.options[Number(inp.dataset.oi)] = e.target.value;
        updateQuestionPreview(cardEl, q, idx);
        updateOutputsUI();
      });
    });

    cardEl.querySelectorAll(`input[name="ans_${idx}"]`).forEach((rad) => {
      rad.addEventListener('change', (e) => {
        q.answer = Number(e.target.value);
        updateQuestionPreview(cardEl, q, idx);
        updateOutputsUI();
      });
    });

    cardEl.querySelector('.del-q-btn').addEventListener('click', () => {
      if (!confirm(`Xóa Câu ${idx + 1}?`)) return;
      state.questions.splice(idx, 1);
      renderQuestionsList();
    });

    cardEl.querySelector('.move-up-btn').addEventListener('click', () => {
      if (idx <= 0) return;
      [state.questions[idx - 1], state.questions[idx]] = [state.questions[idx], state.questions[idx - 1]];
      renderQuestionsList();
    });

    cardEl.querySelector('.move-down-btn').addEventListener('click', () => {
      if (idx >= state.questions.length - 1) return;
      [state.questions[idx + 1], state.questions[idx]] = [state.questions[idx], state.questions[idx + 1]];
      renderQuestionsList();
    });
  });

  updateOutputsUI();
}

function triggerDownload(filename, content) {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function validateBeforeExport() {
  if (!state.chapter.trim() || !state.title.trim()) {
    alert('Vui lòng nhập đầy đủ Chương / Chủ đề và Tên buổi học trước khi xuất file.');
    return false;
  }
  if (!state.questions.length) {
    alert('Đề thi chưa có câu hỏi nào.');
    return false;
  }
  const emptyQ = state.questions.findIndex((q) => !q.question.trim());
  if (emptyQ >= 0) {
    alert(`Câu ${emptyQ + 1} đang bị trống nội dung câu hỏi.`);
    return false;
  }
  return true;
}

// ===== EVENT LISTENERS =====
[metaGrade, metaSubject, metaDate, metaChapter, metaTitle, metaTime].forEach((el) => {
  el.addEventListener('input', () => {
    state.grade = metaGrade.value;
    state.subject = metaSubject.value;
    state.date = metaDate.value;
    state.chapter = metaChapter.value;
    state.title = metaTitle.value;
    state.timeLimitMinutes = Number(metaTime.value) || 15;
    autoSuggestIds();
    updateChapterSuggestions();
    updateOutputsUI();
  });
});

metaTestId.addEventListener('input', () => {
  manualTestId = Boolean(metaTestId.value.trim());
  state.testId = metaTestId.value.trim();
  updateOutputsUI();
});

metaFilePath.addEventListener('input', () => {
  manualFilePath = Boolean(metaFilePath.value.trim());
  state.file = metaFilePath.value.trim();
  updateOutputsUI();
});

fillSampleBtn.addEventListener('click', () => {
  quickPasteInput.value = [
    'Câu 1 [GTLN - GTNN]: Giá trị lớn nhất của hàm số $y = x^3 - 3x$ trên đoạn $[-2; 2]$ là:',
    '*A. $2$',
    'B. $0$',
    'C. $-2$',
    'D. $4$',
    'Giải thích: Ta có $y\' = 3x^2 - 3 = 0 \\Leftrightarrow x = \\pm 1$. So sánh các giá trị suy ra $\\max = 2$.',
    '',
    'Câu 2 [Tiệm cận]: Đồ thị hàm số $y = \\frac{2x - 1}{x + 1}$ có đường tiệm cận ngang là:',
    'A. $y = 1$',
    'B. $y = 2$',
    'C. $x = -1$',
    'D. $y = -1$',
    'Đáp án: B',
    'Giải thích: $\\lim_{x \\to \\pm\\infty} \\frac{2x - 1}{x + 1} = 2$ nên tiệm cận ngang là $y = 2$.'
  ].join('\n');
  parseStatus.textContent = 'Đã điền mẫu thử — bấm "Tách thành câu hỏi" để xem kết quả.';
});

function handleParse(mode) {
  const raw = quickPasteInput.value.trim();
  if (!raw) {
    alert('Hãy dán nội dung đề vào ô trước nhé.');
    return;
  }
  const parsed = parseQuickPaste(raw);
  if (!parsed.length) {
    alert('Không nhận diện được câu hỏi nào. Kiểm tra lại định dạng "Câu 1: ... A. ... B. ...".');
    return;
  }
  if (mode === 'replace') {
    state.questions = parsed;
  } else {
    state.questions = [...state.questions, ...parsed];
  }
  parseStatus.textContent = `Đã tách thành công ${parsed.length} câu hỏi (tổng hiện có ${state.questions.length} câu).`;
  renderQuestionsList();
  questionsListEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

parseReplaceBtn.addEventListener('click', () => handleParse('replace'));
parseAppendBtn.addEventListener('click', () => handleParse('append'));

function addNewQuestion() {
  state.questions.push(createEmptyQuestion());
  renderQuestionsList();
  const lastCard = questionsListEl.lastElementChild;
  if (lastCard) lastCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
addQuestionBtn.addEventListener('click', addNewQuestion);
addQuestionBottomBtn.addEventListener('click', addNewQuestion);

downloadTestBtn.addEventListener('click', () => {
  if (!validateBeforeExport()) return;
  const testObj = buildTestJsonObject();
  triggerDownload(getTestFilename(), JSON.stringify(testObj, null, 2));
});

downloadIndexBtn.addEventListener('click', () => {
  if (!validateBeforeExport()) return;
  const nextIndex = buildUpdatedIndexArray();
  triggerDownload('index.json', JSON.stringify(nextIndex, null, 2));
});

downloadBothBtn.addEventListener('click', () => {
  if (!validateBeforeExport()) return;
  const testObj = buildTestJsonObject();
  const nextIndex = buildUpdatedIndexArray();
  triggerDownload(getTestFilename(), JSON.stringify(testObj, null, 2));
  setTimeout(() => {
    triggerDownload('index.json', JSON.stringify(nextIndex, null, 2));
  }, 380);
});

jsonPreviewTabs.querySelectorAll('.grade-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeJsonTab = btn.dataset.tab;
    jsonPreviewTabs.querySelectorAll('.grade-tab').forEach((b) => b.classList.toggle('active', b === btn));
    updateOutputsUI();
  });
});

copyJsonBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(jsonPreviewCode.textContent);
    const old = copyJsonBtn.textContent;
    copyJsonBtn.textContent = 'Đã copy ✓';
    setTimeout(() => (copyJsonBtn.textContent = old), 1500);
  } catch {
    alert('Không thể copy tự động, bạn hãy bôi đen trong khung JSON để copy nhé.');
  }
});

// Mở đề có sẵn từ tests/index.json
loadExistingSelect.addEventListener('change', async () => {
  const tid = loadExistingSelect.value;
  if (!tid) return;
  const meta = existingIndex.find((t) => t.testId === tid);
  if (!meta) return;
  try {
    const res = await fetch(`${meta.file}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    loadTestIntoEditor({ ...meta, ...data });
  } catch (err) {
    alert(`Không tải được đề "${meta.title}": ${err.message}`);
  }
  loadExistingSelect.value = '';
});

// Mở file .json từ máy
importTestBtn.addEventListener('click', () => importTestFile.click());
importTestFile.addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    loadTestIntoEditor(data);
  } catch {
    alert('File JSON không hợp lệ.');
  }
  importTestFile.value = '';
});

function loadTestIntoEditor(data) {
  state = {
    grade: String(data.grade || '12'),
    subject: data.subject || 'Toán',
    date: data.date || new Date().toISOString().slice(0, 10),
    chapter: data.chapter || '',
    title: data.title || '',
    testId: data.testId || '',
    timeLimitMinutes: Number(data.timeLimitMinutes) || 15,
    file: data.file || '',
    questions: Array.isArray(data.questions)
      ? data.questions.map((q) => {
          const opts = Array.isArray(q.options) ? [...q.options] : [];
          while (opts.length < 4) opts.push('');
          return {
            type: q.type || 'mcq',
            tag: q.tag || '',
            question: q.question || '',
            options: opts,
            answer: Number(q.answer) || 0,
            explanation: q.explanation || ''
          };
        })
      : []
  };
  manualTestId = Boolean(state.testId);
  manualFilePath = Boolean(state.file);
  if (!state.testId || !state.file) autoSuggestIds();
  syncMetaInputsFromState();
  updateChapterSuggestions();
  renderQuestionsList();
}

resetEditorBtn.addEventListener('click', () => {
  if (!confirm('Tạo đề trắng mới và xóa bản nháp hiện tại?')) return;
  localStorage.removeItem(DRAFT_KEY);
  manualTestId = false;
  manualFilePath = false;
  state = {
    grade: '12',
    subject: 'Toán',
    date: new Date().toISOString().slice(0, 10),
    chapter: '',
    title: '',
    testId: '',
    timeLimitMinutes: 15,
    file: '',
    questions: [createEmptyQuestion()]
  };
  quickPasteInput.value = '';
  autoSuggestIds();
  syncMetaInputsFromState();
  updateChapterSuggestions();
  renderQuestionsList();
});

if (switchToTeacherBtn) {
  switchToTeacherBtn.addEventListener('click', () => setUserRole('teacher'));
}

async function init() {
  try {
    const res = await fetch(`./tests/index.json?t=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const raw = await res.json();
      if (Array.isArray(raw)) existingIndex = raw;
    }
    indexSyncStatus.textContent = `Đã đồng bộ ${existingIndex.length} đề hiện có từ tests/index.json`;
  } catch {
    indexSyncStatus.textContent = 'Không đọc được tests/index.json (sẽ tạo file index.json mới).';
  }

  loadExistingSelect.innerHTML =
    '<option value="">Mở đề có sẵn để sửa...</option>' +
    existingIndex
      .map((t) => `<option value="${escapeHtml(t.testId)}">[${t.subject} ${t.grade}] ${escapeHtml(t.title)}</option>`)
      .join('');

  const restored = loadDraft();
  if (!restored) {
    state.questions = [createEmptyQuestion()];
    autoSuggestIds();
  }
  syncMetaInputsFromState();
  updateChapterSuggestions();
  renderQuestionsList();

  // Chờ KaTeX defer tải xong rồi render lại toàn bộ preview lần đầu
  window.addEventListener('load', () => {
    questionsListEl.querySelectorAll('.editor-q-card').forEach((cardEl) => {
      const idx = Number(cardEl.dataset.qidx);
      if (state.questions[idx]) updateQuestionPreview(cardEl, state.questions[idx], idx);
    });
  });
}

init();
