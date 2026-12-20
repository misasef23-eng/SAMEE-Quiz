import { CONFIG } from './config.js';

const LOCAL_KEY = 'samee_quiz_submissions_v1';
const PROFILE_KEY = 'samee_quiz_student_profile_v1';

export function getLocalResults() {
  return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
}

function saveLocal(list) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
}

export function getSavedProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveProfile(studentId, studentName) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify({ studentId, studentName }));
}

export function getRowKey(r) {
  return `${r.timestamp}_${r.studentId}_${r.testId}`;
}

export async function submitResult(payload) {
  if (CONFIG.STORAGE_MODE === 'local') {
    const current = getLocalResults();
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
    return getLocalResults();
  }

  const res = await fetch(`${CONFIG.API_URL}?action=getAll`);
  const json = await res.json();
  return json.ok ? json.data : [];
}

// Học sinh tải file kết quả hoặc GV tải file backup toàn bộ (.json)
export function downloadLocalResults(studentId = '', isBackup = false) {
  const all = getLocalResults();
  const data = studentId ? all.filter((r) => r.studentId === studentId) : all;
  if (!data.length) {
    alert('Chưa có dữ liệu bài làm nào được lưu trên máy này.');
    return;
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  const prefix = isBackup ? 'samee-quiz-backup' : `samee-quiz-${studentId || 'hoc-sinh'}`;
  a.href = url;
  a.download = `${prefix}-${dateTag}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// GV nhập 1 hoặc nhiều file .json, tự động lọc trùng bài đã có
export function mergeImportedResults(incomingList) {
  const current = getLocalResults();
  const seen = new Set(current.map(getRowKey));

  let added = 0;
  incomingList.forEach((item) => {
    if (!item || !item.timestamp || !item.studentId || !item.testId) return;
    const key = getRowKey(item);
    if (!seen.has(key)) {
      seen.add(key);
      current.push(item);
      added += 1;
    }
  });

  saveLocal(current);
  return { added, total: current.length };
}

export function deleteLocalResult(rowKey) {
  const current = getLocalResults();
  const next = current.filter((r) => getRowKey(r) !== rowKey);
  saveLocal(next);
  return next;
}

export function clearAllLocalResults() {
  localStorage.removeItem(LOCAL_KEY);
}
