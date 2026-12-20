import { fetchAllResults, mergeImportedResults } from './api.js';

const filterStudent = document.getElementById('filter-student');
const filterPeriod = document.getElementById('filter-period');
const printBtn = document.getElementById('print-btn');
const importBtn = document.getElementById('import-btn');
const importInput = document.getElementById('import-input');

let allRows = [];

async function init() {
  allRows = await fetchAllResults();

  const studentIds = [...new Set(allRows.map((r) => r.studentId).filter(Boolean))].sort();
  studentIds.forEach((id) => {
    const opt = document.createElement('option');
    opt.value = id;
    opt.textContent = id;
    filterStudent.appendChild(opt);
  });

  render();
}

function render() {
  const sid = filterStudent.value;
  const period = filterPeriod.value;
  const now = Date.now();

  const filtered = allRows.filter((row) => {
    if (sid && row.studentId !== sid) return false;
    const t = new Date(row.timestamp).getTime();
    if (period === 'week' && now - t > 7 * 86400000) return false;
    if (period === 'month' && now - t > 30 * 86400000) return false;
    return true;
  });

  const periodLabel =
    period === 'week' ? '7 ngày gần nhất' : period === 'month' ? '30 ngày gần nhất' : 'Toàn bộ thời gian';
  document.getElementById('report-subtitle').textContent =
    `Đối tượng: ${sid || 'Tất cả học sinh'} • Kỳ báo cáo: ${periodLabel} • Xuất ngày ${new Date().toLocaleDateString('vi-VN')}`;

  document.getElementById('kpi-count').textContent = filtered.length;

  const avg = filtered.length
    ? filtered.reduce((sum, r) => sum + (Number(r.total) ? (Number(r.score) / Number(r.total)) * 10 : 0), 0) / filtered.length
    : 0;
  document.getElementById('kpi-avg').textContent = avg.toFixed(1);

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
  const topWeak = Object.entries(tagCounts).sort((a, b) => b[1] - a[1])[0];
  document.getElementById('kpi-weak').textContent = topWeak ? `${topWeak[0]} (${topWeak[1]} lần)` : '—';

  const tbody = document.getElementById('table-body');
  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="muted">Chưa có dữ liệu trong khoảng thời gian này.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .map((r) => {
      const dateStr = new Date(r.timestamp).toLocaleDateString('vi-VN');
      return `
      <tr>
        <td>${dateStr}</td>
        <td><strong>${r.studentId}</strong></td>
        <td>${r.testTitle}</td>
        <td>${r.score}/${r.total}</td>
        <td>${r.wrongTags || '—'}</td>
      </tr>`;
    })
    .join('');
}

filterStudent.addEventListener('change', render);
filterPeriod.addEventListener('change', render);
printBtn.addEventListener('click', () => window.print());

importBtn.addEventListener('click', () => importInput.click());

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

  filterStudent.innerHTML = '<option value="">Tất cả học sinh</option>';
  await init();
});

init();
