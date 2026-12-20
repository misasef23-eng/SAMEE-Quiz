import { CONFIG } from './config.js';

const LOCAL_KEY = 'samee_quiz_submissions_v1';

function getLocal() {
  return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
}

function saveLocal(list) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
}

export async function submitResult(payload) {
  if (CONFIG.STORAGE_MODE === 'local') {
    const current = getLocal();
    current.push({
      ...payload,
      wrongTags: (payload.wrongTags || []).join(', '),
      answersJson: JSON.stringify(payload.answers || {})
    });
    saveLocal(current);
    return { ok: true, mode: 'local' };
  }

  // Trạng thái chờ cho Google Sheets
  const res = await fetch(CONFIG.API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function fetchAllResults() {
  if (CONFIG.STORAGE_MODE === 'local') {
    return getLocal();
  }

  const res = await fetch(`${CONFIG.API_URL}?action=getAll`);
  const json = await res.json();
  return json.ok ? json.data : [];
}

// Học sinh bấm để tải file .json gửi cho GV
export function downloadLocalResults(studentId = '') {
  const all = getLocal();
  const data = studentId ? all.filter((r) => r.studentId === studentId) : all;
  if (!data.length) {
    alert('Chưa có dữ liệu bài làm nào được lưu trên máy này.');
    return;
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `samee-quiz-${studentId || 'hoc-sinh'}-${dateTag}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// GV nhập 1 hoặc nhiều file .json, tự động lọc trùng bài đã có
export function mergeImportedResults(incomingList) {
  const current = getLocal();
  const seen = new Set(current.map((r) => `${r.timestamp}_${r.studentId}_${r.testId}`));

  let added = 0;
  incomingList.forEach((item) => {
    if (!item || !item.timestamp || !item.studentId || !item.testId) return;
    const key = `${item.timestamp}_${item.studentId}_${item.testId}`;
    if (!seen.has(key)) {
      seen.add(key);
      current.push(item);
      added += 1;
    }
  });

  saveLocal(current);
  return { added, total: current.length };
}
