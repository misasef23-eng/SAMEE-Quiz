// Câu hỏi yêu thích: lưu nguyên nội dung câu, ôn lại ngay, không tính vào điểm
import { escapeHtml } from './util.js';
const KEY = 'samee_quiz_fav_v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = (d) => { localStorage.setItem(KEY, JSON.stringify(d)); refresh(); };
const math = (el) => window.renderMathInElement?.(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
let entry = null;

function refresh() {
  const n = Object.keys(load()).length;
  if (!entry) return;
  entry.textContent = `★ Câu đã lưu (${n})`;
  entry.hidden = !n;
}

export function mountFavoritesEntry(parent) {
  entry = document.createElement('button');
  entry.type = 'button';
  entry.id = 'fav-open';
  entry.className = 'outline-primary';
  entry.style.margin = '0 0 12px';
  entry.addEventListener('click', openList);
  parent.prepend(entry);
  refresh();
}

export function addStars(cards, test) {
  cards.forEach((card, i) => {
    const q = test.questions[i];
    if (!q || card.querySelector('.fav-btn')) return;
    const key = `${test.testId}|${q.id}`;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'fav-btn secondary btn-sm';
    b.style.float = 'right';
    const paint = () => { b.textContent = load()[key] ? '★ Đã lưu' : '☆ Lưu câu'; };
    b.addEventListener('click', () => {
      const d = load();
      if (d[key]) delete d[key];
      else d[key] = { question: q.question, options: q.options, answer: q.answer, explanation: q.explanation || '', title: test.title };
      save(d);
      paint();
    });
    paint();
    card.prepend(b);
  });
}

function openList() {
  const box = document.createElement('div');
  box.className = 'modal-backdrop';
  box.innerHTML = `<div class="modal" style="max-width:600px;max-height:90vh;overflow:auto;">
    <div class="row" style="justify-content:space-between;"><h3 style="margin:0;">Câu đã lưu</h3><button type="button" class="secondary btn-sm" data-close>Đóng</button></div>
    ${Object.entries(load()).map(([key, q], i) => `<div class="card fav-item" data-key="${escapeHtml(key)}" style="box-shadow:none;">
      <div class="muted">${escapeHtml(q.title || '')}</div>
      <div class="rich-text" style="margin:6px 0;">${escapeHtml(q.question)}</div>
      ${q.options.map((o, j) => `<label class="option"><input type="radio" name="fav${i}" value="${j}"> <span><strong>${'ABCDEF'[j]}.</strong> ${escapeHtml(o)}</span></label>`).join('')}
      <div class="fav-result rich-text"></div>
      <button type="button" class="link-btn" data-remove>Bỏ lưu (đã nắm chắc)</button></div>`).join('')}</div>`;
  box.addEventListener('change', (e) => {
    const item = e.target.closest('.fav-item');
    const q = load()[item.dataset.key];
    const picked = Number(e.target.value);
    item.querySelectorAll('input').forEach((input) => {
      input.disabled = true;
      const j = Number(input.value);
      if (j === q.answer) input.closest('label').classList.add('option-correct');
      else if (j === picked) input.closest('label').classList.add('option-wrong');
    });
    const out = item.querySelector('.fav-result');
    out.innerHTML = `<strong>${picked === q.answer ? 'Chính xác' : 'Chưa đúng'}</strong>${q.explanation ? ` · ${escapeHtml(q.explanation)}` : ''}`;
    math(out);
  });
  box.addEventListener('click', (e) => {
    if (e.target.matches('[data-close]')) box.remove();
    if (e.target.matches('[data-remove]')) {
      const item = e.target.closest('.fav-item');
      const d = load();
      delete d[item.dataset.key];
      save(d);
      item.remove();
    }
  });
  document.body.appendChild(box);
  math(box);
}
