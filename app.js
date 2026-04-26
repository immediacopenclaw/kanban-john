const STORAGE_KEY = 'kanban-cards-john-v2';

const columns = ['todo', 'in-progress', 'done', 'testers'];
const columnLabels = { todo: 'To Do', 'in-progress': 'In Progress', done: 'Done', testers: 'Testers' };

let cards = load();
let dragSrcId = null;

// ── Persistence ──────────────────────────────────────────────────────────────

function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultCards(); }
  catch { return defaultCards(); }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

function defaultCards() {
  return [
    { id: uid(), title: 'Jack Leahy', desc: 'Cinematographer / DP. Friend of immediac. Has dedicated kanban: https://immediacopenclaw.github.io/kanban/', column: 'testers' },
    { id: uid(), title: 'Dave Thomas', desc: 'Chairman, CXC Global. Founder. Has dedicated kanban: https://immediacopenclaw.github.io/kanban-cxc/', column: 'testers' },
  ];
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ── Rendering ────────────────────────────────────────────────────────────────

function render() {
  columns.forEach(col => {
    const container = document.getElementById(col);
    const colCards = cards.filter(c => c.column === col);

    container.innerHTML = colCards.length === 0
      ? '<p class="empty-state">Drop cards here</p>'
      : colCards.map(cardHTML).join('');

    document.querySelector(`[data-column="${col}"] .count`).textContent = colCards.length;

    container.querySelectorAll('.card').forEach(el => {
      el.addEventListener('dragstart', onDragStart);
      el.addEventListener('dragend', onDragEnd);
      el.querySelector('.btn-delete').addEventListener('click', () => deleteCard(el.dataset.id));
      el.querySelector('.btn-move').addEventListener('click', () => moveCard(el.dataset.id));
    });
  });

  columns.forEach(col => {
    const container = document.getElementById(col);
    container.addEventListener('dragover', onDragOver);
    container.addEventListener('dragleave', onDragLeave);
    container.addEventListener('drop', e => onDrop(e, col));
  });
}

function cardHTML(card) {
  return `
    <div class="card" draggable="true" data-id="${card.id}">
      <div class="card-title">${escape(card.title)}</div>
      ${card.desc ? `<div class="card-desc">${escape(card.desc)}</div>` : ''}
      <div class="card-actions">
        <button class="btn-move" title="Move to next column">→ Move</button>
        <button class="btn-delete" title="Delete card">Delete</button>
      </div>
    </div>`;
}

function escape(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── Card ops ─────────────────────────────────────────────────────────────────

function addCard(title, desc, column) {
  cards.push({ id: uid(), title: title.trim(), desc: desc.trim(), column });
  save();
  render();
}

function deleteCard(id) {
  cards = cards.filter(c => c.id !== id);
  save();
  render();
}

function moveCard(id) {
  const card = cards.find(c => c.id === id);
  if (!card) return;
  const idx = columns.indexOf(card.column);
  card.column = columns[(idx + 1) % columns.length];
  save();
  render();
}

// ── Drag and drop ────────────────────────────────────────────────────────────

function onDragStart(e) {
  dragSrcId = e.currentTarget.dataset.id;
  e.currentTarget.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}

function onDragEnd(e) {
  e.currentTarget.classList.remove('dragging');
}

function onDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  e.currentTarget.classList.add('drag-over');
}

function onDragLeave(e) {
  e.currentTarget.classList.remove('drag-over');
}

function onDrop(e, col) {
  e.preventDefault();
  e.currentTarget.classList.remove('drag-over');
  if (!dragSrcId) return;
  const card = cards.find(c => c.id === dragSrcId);
  if (card) { card.column = col; save(); render(); }
  dragSrcId = null;
}

// ── Modal ────────────────────────────────────────────────────────────────────

const modal = document.getElementById('modal');
const titleInput = document.getElementById('card-title');
const descInput = document.getElementById('card-desc');
const colSelect = document.getElementById('card-column');

document.getElementById('add-card-btn').addEventListener('click', () => {
  titleInput.value = '';
  descInput.value = '';
  colSelect.value = 'todo';
  modal.hidden = false;
  titleInput.focus();
});

document.getElementById('cancel-btn').addEventListener('click', () => {
  modal.hidden = true;
});

modal.addEventListener('click', e => {
  if (e.target === modal) modal.hidden = true;
});

document.getElementById('save-btn').addEventListener('click', () => {
  const title = titleInput.value.trim();
  if (!title) { titleInput.focus(); return; }
  addCard(title, descInput.value, colSelect.value);
  modal.hidden = true;
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') modal.hidden = true;
  if (e.key === 'Enter' && !modal.hidden && document.activeElement !== descInput) {
    document.getElementById('save-btn').click();
  }
});

// ── Init ─────────────────────────────────────────────────────────────────────

render();
