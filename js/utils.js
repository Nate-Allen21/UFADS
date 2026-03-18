/* =============================================
   TESOURARIA UFADS — utils.js
   Funções utilitárias e gerenciamento do DB
   ============================================= */

// ===== DATABASE =====
let DB = {
  congs: [],
  mulheres: [],
  caixa: [],
  unifFest: [],
  unifPand: [],
  vendas: []
};

function saveDB() {
  localStorage.setItem('ufads_db', JSON.stringify(DB));
}

function loadDB() {
  const d = localStorage.getItem('ufads_db');
  if (d) DB = JSON.parse(d);
}

// ===== FORMATTERS =====
function fmt(v) {
  return 'R$ ' + parseFloat(v || 0).toFixed(2).replace('.', ',');
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

// ===== STATUS =====
function calcStatus(pago, total) {
  const p = parseFloat(pago) || 0;
  const t = parseFloat(total) || 0;
  if (p <= 0) return 'pendente';
  if (p >= t)  return 'pago';
  return 'parcial';
}

function statusBadge(s) {
  if (s === 'pago')    return '<span class="badge badge-success">Pago</span>';
  if (s === 'parcial') return '<span class="badge badge-warning">Parcial</span>';
  return '<span class="badge badge-danger">Pendente</span>';
}

// ===== ALERTS =====
function showAlert(elId, type = 'success', msg = '') {
  const el = document.getElementById(elId);
  if (!el) return;
  if (msg) el.textContent = msg;
  el.style.display = 'block';
  setTimeout(() => (el.style.display = 'none'), 3000);
}

// ===== DATE =====
function today() {
  return new Date().toISOString().split('T')[0];
}

function setDefaultDates(ids) {
  const t = today();
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = t;
  });
}

// ===== CONGREGATION SELECTS =====
function populateCongSelects(selectIds = [], filterIds = []) {
  const opts = '<option value="">Selecione</option>' +
    DB.congs.map(c => `<option value="${c.nome}">${c.nome}</option>`).join('');

  selectIds.forEach(sel => {
    const e = document.getElementById(sel);
    if (!e) return;
    const v = e.value;
    e.innerHTML = opts;
    e.value = v;
  });

  const filterOpts = '<option value="">Todas</option>' +
    DB.congs.map(c => `<option value="${c.nome}">${c.nome}</option>`).join('');

  filterIds.forEach(sel => {
    const e = document.getElementById(sel);
    if (!e) return;
    const v = e.value;
    e.innerHTML = filterOpts;
    e.value = v;
  });
}
