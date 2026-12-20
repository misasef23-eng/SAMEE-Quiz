import {
  fetchAllResults,
  mergeImportedResults,
  downloadLocalResults,
  shareLocalResults,
  deleteLocalResult,
  clearAllLocalResults,
  getRowKey,
  getUserRole,
  getCustomTests
} from './api.js';
import { initLayout } from './layout.js';

initLayout('dashboard');

const filterGrade = document.getElementById('filter-grade');
const filterSubject = document.getElementById('filter-subject');
const filterStudent = document.getElementById('filter-student');
const filterTest = document.getElementById('filter-test');
const filterPeriod = document.getElementById('filter-period');
const printBtn = document.getElementById('print-btn');
const importBtn = document.getElementById('import-btn');
const importInput = document.getElementById('import-input');
const backupBtn = document.getElementById('backup-btn');
const clearBtn = document.getElementById('clear-btn');
const shareBtn = document.getElementById('share-btn');
const studentDownloadBtn = document.getElementById('student-download-btn');
const dashboardTitle = document.getElementById('dashboard-title');
const dashboardSubtitle = document.getElementById('dashboard-subtitle');

function isTeacher() {
  return getUserRole() === 'teacher';
}

function applyRoleUI() {
  const teacher = isTeacher();
  if (dashboardTitle && dashboardSubtitle) {
    if (teacher) {
      dashboardTitle.textContent = 'Kết quả & Tổng kết';
      dashboardSubtitle.textContent = 'Nhập dữ liệu học sinh, thêm nhận xét và xuất báo cáo PDF A4';
    } else {
      dashboardTitle.textContent = 'Kết quả học tập';
      dashboardSubtitle.textContent = 'Xem lại lịch sử điểm số, chuyên đề cần ôn và chia sẻ kết quả cho giáo viên';
    }
  }
  if (shareBtn) {
    shareBtn.className = teacher ? 'secondary' : '';
    shareBtn.textContent = teacher ? 'Chia sẻ (.json)' : 'Chia sẻ kết quả';
  }
}

const noteInput = document.getElementById('teacher-note-input');
const notePrint = document.getElementById('teacher-note-print');
const noteBox = document.getElementById('note-box');

const detailModal = document.getElementById('detail-modal');
const modalClose = document.getElementById('modal-close');
const modalTitle = document.getElementById('modal-title');
const modalSubtitle = document.getElementById('modal-subtitle');
const modalBody = document.getElementById('modal-body');

let allRows = [];
let testMetaMap = {};
let testCache = {};
let scoreChart = null;
let tagChart = null;

function toScale10(r) {
  const total = Number(r.total);
  return total > 0 ? (Number(r.score) / total) * 10 : 0;
}

function getScoreClass(s) {
  if (s >= 8) return 'score-high';
  if (s >= 6.5) return 'score-mid';
  if (s >= 5) return 'score-low';
  return 'score-bad';
}

function getSubjectClass(subject) {
  if (subject === 'Toán') return 'subj-toan';
  if (subject === 'Hóa') return 'subj-hoa';
  if (subject === 'Sinh') return 'subj-sinh';
  return '';
}

function enrichRow(r) {
  const meta = testMetaMap[r.testId] || {};
  return {
    ...r,
    grade: String(r.grade || meta.grade || ''),
    subject: r.subject || meta.subject || '',
    chapter: r.chapter || meta.chapter || ''
  };
}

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

async function loadTestIndex() {
  testMetaMap = {};
  try {
    const res = await fetch(`./tests/index.json?t=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const list = await res.json();
      list.forEach((t) => {
        testMetaMap[t.testId] = t;
      });
    }
  } catch {
    // Fallback to custom tests only
  }
  getCustomTests().forEach((t) => {
    testMetaMap[t.testId] = t;
    testCache[t.testId] = t;
  });
}

async function getTestData(testId) {
  if (testCache[testId]) return testCache[testId];
  const localMatch = getCustomTests().find((t) => t.testId === testId);
  if (localMatch) {
    testCache[testId] = localMatch;
    return localMatch;
  }
  const meta = testMetaMap[testId];
  if (!meta || !meta.file) return null;
  try {
    const res = await fetch(`${meta.file}?t=${Date.now()}`, { cache: 'no-store' });
    const data = await res.json();
    testCache[testId] = data;
    return data;
  } catch {
    return null;
  }
}

function populateFilters() {
  const prevSid = filterStudent.value;
  const prevTid = filterTest.value;

  const studentMap = new Map();
  const testMap = new Map();
  allRows.forEach((r) => {
    if (r.studentId) {
      const existing = studentMap.get(r.studentId);
      if (!existing || r.studentName) studentMap.set(r.studentId, r.studentName || '');
    }
    if (r.testId) {
      testMap.set(r.testId, r.testTitle || r.testId);
    }
  });

  filterStudent.innerHTML = '<option value="">Tất cả học sinh</option>';
  [...studentMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .forEach(([id, name]) => {
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = name ? `${id} — ${name}` : id;
      filterStudent.appendChild(opt);
    });

  filterTest.innerHTML = '<option value="">Tất cả bài kiểm tra</option>';
  [...testMap.entries()].forEach(([id, title]) => {
    const opt = document.createElement('option');
    opt.value = id;
    opt.textContent = `${title} (${id})`;
    filterTest.appendChild(opt);
  });

  filterStudent.value = studentMap.has(prevSid) ? prevSid : '';
  filterTest.value = testMap.has(prevTid) ? prevTid : '';
}

function getPreviousPeriodAvg(grade, subject, sid, tid, period, now) {
  if (period !== 'week' && period !== 'month') return null;
  const days = period === 'week' ? 7 : 30;
  const ms = days * 86400000;
  const prevRows = allRows.filter((r) => {
    if (grade && r.grade !== grade) return false;
    if (subject && r.subject !== subject) return false;
    if (sid && r.studentId !== sid) return false;
    if (tid && r.testId !== tid) return false;
    const diff = now - new Date(r.timestamp).getTime();
    return diff > ms && diff <= 2 * ms;
  });
  if (!prevRows.length) return null;
  return prevRows.reduce((s, r) => s + toScale10(r), 0) / prevRows.length;
}

function renderCharts(filtered) {
  const chrono = [...filtered].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  const lineLabels = chrono.map((r) => {
    const d = new Date(r.timestamp).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
    return `${d} (${r.testId})`;
  });
  const lineData = chrono.map((r) => Number(toScale10(r).toFixed(2)));

  if (scoreChart) scoreChart.destroy();
  const scoreCtx = document.getElementById('score-chart').getContext('2d');
  scoreChart = new Chart(scoreCtx, {
    type: 'line',
    data: {
      labels: lineLabels,
      datasets: [
        {
          label: 'Điểm (thang 10)',
          data: lineData,
          borderColor: '#a23c3e',
          backgroundColor: 'rgba(162, 60, 62, 0.12)',
          fill: true,
          tension: 0.3,
          pointRadius: 4,
          pointBackgroundColor: '#a23c3e'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { min: 0, max: 10, ticks: { stepSize: 2 }, grid: { color: '#f2efec' } },
        x: { grid: { display: false } }
      }
    }
  });

  const tagCounts = {};
  filtered.forEach((r) => {
    if (!r.wrongTags) return;
    String(r.wrongTags)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((tag) => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
  });

  const sortedTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);

  if (tagChart) tagChart.destroy();
  const tagCtx = document.getElementById('tag-chart').getContext('2d');
  tagChart = new Chart(tagCtx, {
    type: 'bar',
    data: {
      labels: sortedTags.length ? sortedTags.map((t) => t[0]) : ['Chưa có lỗi sai'],
      datasets: [
        {
          label: 'Số lần sai',
          data: sortedTags.length ? sortedTags.map((t) => t[1]) : [0],
          backgroundColor: sortedTags.length ? '#a23c3e' : '#d6d0ca',
          borderRadius: 6
        }
      ]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#f2efec' } },
        y: { grid: { display: false } }
      }
    }
  });
}

async function openDetailModal(row) {
  const dateStr = new Date(row.timestamp).toLocaleString('vi-VN');
  const scope = [row.subject, row.grade ? `Lớp ${row.grade}` : ''].filter(Boolean).join(' ');
  modalTitle.textContent = `${row.testTitle} — ${row.score}/${row.total}`;
  modalSubtitle.textContent =
    `Mã HS: ${row.studentId}${row.studentName ? ' (' + row.studentName + ')' : ''}${scope ? ' • ' + scope : ''} • Nộp lúc ${dateStr}`;

  let parsedAnswers = {};
  try {
    parsedAnswers = typeof row.answersJson === 'string' ? JSON.parse(row.answersJson) : (row.answers || {});
  } catch {
    parsedAnswers = {};
  }

  const testData = await getTestData(row.testId);
  const labels = ['A', 'B', 'C', 'D', 'E', 'F'];

  if (testData && Array.isArray(testData.questions)) {
    modalBody.innerHTML = testData.questions
      .map((q, idx) => {
        const picked = parsedAnswers[q.id];
        const isCorrect = q.type === 'mcq' ? picked === q.answer : false;
        const pickedText =
          q.type === 'mcq' && picked !== null && picked !== undefined && q.options[picked] !== undefined
            ? `<strong>${labels[picked]}.</strong> ${q.options[picked]}`
            : '<em>Chưa chọn</em>';
        const correctText =
          q.type === 'mcq' && q.options[q.answer] !== undefined
            ? `<strong>${labels[q.answer]}.</strong> ${q.options[q.answer]}`
            : String(q.answer ?? '');

        return `
        <div class="card ${isCorrect ? 'result-ok' : 'result-bad'}" style="padding: 14px; box-shadow:none;">
          <div><strong>Câu ${idx + 1} (${isCorrect ? 'Đúng' : 'Sai'}):</strong> ${q.tag ? `<span class="badge">${q.tag}</span>` : ''}</div>
          <div style="margin: 6px 0;">${q.question}</div>
          <div style="font-size: 13px;">HS chọn: ${pickedText}</div>
          ${!isCorrect ? `<div style="font-size: 13px; margin-top: 2px;">Đáp án đúng: ${correctText}</div>` : ''}
          ${q.explanation ? `<div class="muted" style="font-size: 13px; margin-top: 4px;"><em>Giải thích:</em> ${q.explanation}</div>` : ''}
        </div>`;
      })
      .join('');
    renderMath(modalBody);
  } else {
    const entries = Object.entries(parsedAnswers);
    modalBody.innerHTML = entries.length
      ? `<table><thead><tr><th>Câu hỏi</th><th>Đáp án HS chọn</th></tr></thead><tbody>${entries
          .map(([k, v]) => `<tr><td>${k}</td><td>${v === null ? 'Bỏ trống' : v}</td></tr>`)
          .join('')}</tbody></table>`
      : '<p class="muted">Không có dữ liệu chi tiết từng câu cho bài làm này.</p>';
  }

  detailModal.classList.remove('hidden');
}

function render() {
  const grade = filterGrade.value;
  const subject = filterSubject.value;
  const sid = filterStudent.value;
  const tid = filterTest.value;
  const period = filterPeriod.value;
  const now = Date.now();

  const filtered = allRows.filter((row) => {
    if (grade && row.grade !== grade) return false;
    if (subject && row.subject !== subject) return false;
    if (sid && row.studentId !== sid) return false;
    if (tid && row.testId !== tid) return false;
    const t = new Date(row.timestamp).getTime();
    if (period === 'week' && now - t > 7 * 86400000) return false;
    if (period === 'month' && now - t > 30 * 86400000) return false;
    return true;
  });

  const studentLabel = sid ? filterStudent.options[filterStudent.selectedIndex].text : 'Tất cả học sinh';
  const scopeLabel = [
    grade ? `Lớp ${grade}` : 'Tất cả khối',
    subject ? `Môn ${subject}` : 'Tất cả môn'
  ].join(' • ');
  const periodLabel =
    period === 'week' ? '7 ngày gần nhất (Tuần)' : period === 'month' ? '30 ngày gần nhất (Tháng)' : 'Toàn bộ thời gian';

  document.getElementById('report-meta').innerHTML = `
    <div><strong>Đối tượng:</strong> ${studentLabel}</div>
    <div><strong>Phạm vi:</strong> ${scopeLabel}</div>
    <div><strong>Kỳ báo cáo:</strong> ${periodLabel} • Xuất ${new Date().toLocaleDateString('vi-VN')}</div>
  `;

  document.getElementById('kpi-count').textContent = filtered.length;

  const scores10 = filtered.map(toScale10);
  const avg = scores10.length ? scores10.reduce((a, b) => a + b, 0) / scores10.length : 0;
  document.getElementById('kpi-avg').textContent = avg.toFixed(1);

  const deltaEl = document.getElementById('kpi-delta');
  const prevAvg = getPreviousPeriodAvg(grade, subject, sid, tid, period, now);
  if (prevAvg !== null && scores10.length) {
    const diff = avg - prevAvg;
    const sign = diff >= 0 ? '▲ +' : '▼ ';
    deltaEl.textContent = `${sign}${diff.toFixed(1)} so với kỳ trước`;
    deltaEl.className = `delta ${diff >= 0 ? 'up' : 'down'}`;
  } else {
    deltaEl.textContent = '';
    deltaEl.className = 'delta';
  }

  document.getElementById('kpi-minmax').textContent = scores10.length
    ? `${Math.max(...scores10).toFixed(1)} / ${Math.min(...scores10).toFixed(1)}`
    : '—';

  const sumScore = filtered.reduce((s, r) => s + Number(r.score || 0), 0);
  const sumTotal = filtered.reduce((s, r) => s + Number(r.total || 0), 0);
  const acc = sumTotal > 0 ? Math.round((sumScore / sumTotal) * 100) : 0;
  document.getElementById('kpi-acc').textContent = `${acc}%`;

  renderCharts(filtered);

  const tbody = document.getElementById('table-body');
  const colCount = isTeacher() ? 7 : 6;
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="${colCount}" class="muted">Chưa có dữ liệu phù hợp bộ lọc.</td></tr>`;
    return;
  }

  const sortedDesc = [...filtered].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  tbody.innerHTML = sortedDesc
    .map((r, idx) => {
      const dateStr = new Date(r.timestamp).toLocaleDateString('vi-VN');
      const key = getRowKey(r);
      const s10 = toScale10(r);
      const subjTag = r.subject
        ? `<span class="subj-tag ${getSubjectClass(r.subject)}">${r.subject}${r.grade ? ' ' + r.grade : ''}</span>`
        : '—';
      return `
      <tr class="clickable" data-idx="${idx}">
        <td>${dateStr}</td>
        <td><strong>${r.studentId}</strong>${r.studentName ? `<div class="muted" style="font-size:12px;">${r.studentName}</div>` : ''}</td>
        <td>${subjTag}</td>
        <td>${r.testTitle}</td>
        <td><span class="score-pill ${getScoreClass(s10)}">${s10.toFixed(1)}</span> <span class="muted">(${r.score}/${r.total})</span></td>
        <td>${r.wrongTags || '—'}</td>
        <td class="no-print teacher-only">
          <button type="button" class="danger btn-sm delete-row-btn" data-key="${encodeURIComponent(key)}">Xóa</button>
        </td>
      </tr>`;
    })
    .join('');

  tbody.querySelectorAll('tr.clickable').forEach((tr) => {
    tr.addEventListener('click', (e) => {
      if (e.target.closest('.delete-row-btn')) return;
      const idx = Number(tr.dataset.idx);
      openDetailModal(sortedDesc[idx]);
    });
  });

  tbody.querySelectorAll('.delete-row-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!isTeacher()) return;
      if (!confirm('Xóa bài làm này khỏi máy?')) return;
      const key = decodeURIComponent(btn.dataset.key);
      allRows = deleteLocalResult(key).map(enrichRow);
      populateFilters();
      render();
    });
  });
}

noteInput.addEventListener('input', () => {
  const val = noteInput.value.trim();
  notePrint.textContent = val;
  noteBox.classList.toggle('empty-note', !val);
});

filterGrade.addEventListener('change', render);
filterSubject.addEventListener('change', render);
filterStudent.addEventListener('change', render);
filterTest.addEventListener('change', render);
filterPeriod.addEventListener('change', render);
printBtn.addEventListener('click', () => {
  if (!isTeacher()) return;
  window.print();
});

shareBtn.addEventListener('click', () => {
  const sid = filterStudent.value;
  shareLocalResults(sid, isTeacher() && !sid);
});

studentDownloadBtn.addEventListener('click', () => {
  const sid = filterStudent.value;
  downloadLocalResults(sid, false);
});
backupBtn.addEventListener('click', () => downloadLocalResults('', true));

clearBtn.addEventListener('click', () => {
  if (!isTeacher() || !allRows.length) return;
  if (!confirm('Xóa toàn bộ dữ liệu bài làm đang lưu trên trình duyệt này? (Nên bấm Backup trước)')) return;
  clearAllLocalResults();
  allRows = [];
  populateFilters();
  render();
});

importBtn.addEventListener('click', () => {
  if (!isTeacher()) return;
  importInput.click();
});

importInput.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;

  let totalAdded = 0;
  for (const file of files) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      const { added } = mergeImportedResults(list);
      totalAdded += added;
    } catch {
      alert(`File "${file.name}" không đúng định dạng JSON.`);
    }
  }

  importInput.value = '';
  alert(`Đã nhập thêm ${totalAdded} bài làm mới (tự động bỏ qua bài trùng).`);

  allRows = (await fetchAllResults()).map(enrichRow);
  populateFilters();
  render();
});

modalClose.addEventListener('click', () => detailModal.classList.add('hidden'));
detailModal.addEventListener('click', (e) => {
  if (e.target === detailModal) detailModal.classList.add('hidden');
});

window.addEventListener('samee:role-change', () => {
  applyRoleUI();
  render();
});

async function init() {
  applyRoleUI();
  await loadTestIndex();
  allRows = (await fetchAllResults()).map(enrichRow);
  populateFilters();
  render();
}

init();
