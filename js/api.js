import { CONFIG } from './config.js';

const LOCAL_KEY = 'samee_quiz_submissions_v1';
const PROFILE_KEY = 'samee_quiz_student_profile_v1';
const ROLE_KEY = 'samee_quiz_role_v1';

export function getUserRole() {
  const role = localStorage.getItem(ROLE_KEY);
  return role === 'teacher' || role === 'student' ? role : null;
}

export function setUserRole(role) {
  if (role !== 'teacher' && role !== 'student') return;
  localStorage.setItem(ROLE_KEY, role);
  window.dispatchEvent(new CustomEvent('samee:role-change', { detail: { role } }));
}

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

function buildExportBundle(studentId = '', isBackup = false) {
  const all = getLocalResults();
  const data = studentId ? all.filter((r) => r.studentId === studentId) : all;
  if (!data.length) return null;

  const dateTag = new Date().toISOString().slice(0, 10);
  const safeId = studentId ? studentId.replace(/[^a-zA-Z0-9_-]/g, '') : 'hoc-sinh';
  const prefix = isBackup ? 'samee-quiz-backup' : `samee-quiz-${safeId || 'hoc-sinh'}`;
  const filename = `${prefix}-${dateTag}.json`;
  const jsonText = JSON.stringify(data, null, 2);
  return { data, jsonText, filename };
}

// Tải trực tiếp file .json về máy
export function downloadLocalResults(studentId = '', isBackup = false) {
  const bundle = buildExportBundle(studentId, isBackup);
  if (!bundle) {
    alert('Chưa có dữ liệu bài làm nào được lưu trên thiết bị này.');
    return false;
  }

  const blob = new Blob([bundle.jsonText], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = bundle.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

// Chia sẻ gốc trên iPhone / iOS / Android (Web Share API) -> mở Share Sheet gửi Zalo, Messenger, AirDrop, Tệp...
// Tự động fallback sang tải file .json nếu trình duyệt máy tính không hỗ trợ chia sẻ file
export async function shareLocalResults(studentId = '', isBackup = false) {
  const bundle = buildExportBundle(studentId, isBackup);
  if (!bundle) {
    alert('Chưa có dữ liệu bài làm nào được lưu trên thiết bị này.');
    return { ok: false, reason: 'empty' };
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof File === 'function') {
    const candidates = [
      new File([bundle.jsonText], bundle.filename, { type: 'application/json' }),
      new File([bundle.jsonText], bundle.filename, { type: 'text/plain' })
    ];

    for (const file of candidates) {
      const canShareFile =
        typeof navigator.canShare === 'function' ? navigator.canShare({ files: [file] }) : true;
      if (!canShareFile) continue;

      try {
        // Trên iOS Safari, chỉ truyền { files, title } để Share Sheet gửi gọn 1 file duy nhất qua Zalo/Messenger/AirDrop
        await navigator.share({
          files: [file],
          title: bundle.filename
        });
        return { ok: true, method: 'share' };
      } catch (err) {
        if (err && err.name === 'AbortError') {
          // Người dùng tự đóng bảng chia sẻ trên iPhone -> không báo lỗi và không tải đè
          return { ok: false, reason: 'cancelled' };
        }
        // Thử định dạng tiếp theo hoặc fallback tải file
      }
    }
  }

  downloadLocalResults(studentId, isBackup);
  return { ok: true, method: 'download' };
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
