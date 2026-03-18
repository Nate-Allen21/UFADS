/* =============================================
   TESOURARIA UFADS — uniforme-festividade.js
   Controle de pagamentos do uniforme da festividade
   ============================================= */

function calcUF() {
  const t  = parseFloat(document.getElementById('ufTotal').value) || 0;
  const p  = parseFloat(document.getElementById('ufPix').value)   || 0;
  const d  = parseFloat(document.getElementById('ufDin').value)   || 0;
  const pg = p + d;
  const pen = Math.max(0, t - pg);
  const st  = calcStatus(pg, t);

  const stLabel = st === 'pago' ? '✅ Pago' : st === 'parcial' ? '⚠️ Parcial' : '❌ Pendente';

  document.getElementById('ufCalc').innerHTML = `
    <div class="total-box"><label>Total Pago</label><span style="color:#2ecc71">${fmt(pg)}</span></div>
    <div class="total-box"><label>Pendente</label><span style="color:var(--danger)">${fmt(pen)}</span></div>
    <div class="total-box"><label>Status</label><span>${stLabel}</span></div>`;
}

function saveUF() {
  const cong  = document.getElementById('ufCong').value;
  const nome  = document.getElementById('ufNome').value.trim();
  const total = parseFloat(document.getElementById('ufTotal').value);

  if (!cong || !nome || !total) {
    showAlert('ufErr', 'error', 'Preencha os campos obrigatórios.');
    return;
  }

  const pix = parseFloat(document.getElementById('ufPix').value) || 0;
  const din = parseFloat(document.getElementById('ufDin').value) || 0;
  const pg  = pix + din;

  if (pg > total) {
    showAlert('ufErr', 'error', 'Valor pago não pode ser maior que o total.');
    return;
  }

  const pen    = total - pg;
  const status = calcStatus(pg, total);
  const dataVal = document.getElementById('ufData').value;

  const rec = {
    id: genId(), cong, nome,
    tel:     document.getElementById('ufTel').value,
    uniNome: document.getElementById('ufUniNome').value,
    total, pix, din, pg, pen, status,
    data: dataVal,
    obs:  document.getElementById('ufObs').value
  };

  DB.unifFest.push(rec);

  // Lançar no caixa
  if (pg > 0) {
    DB.caixa.push({
      id: genId(), tipo: 'entrada', data: dataVal,
      cat: 'Uniforme Festividade', valor: pg,
      desc: `Uniforme Festividade - ${nome}`,
      forma: pix > 0 && din > 0 ? 'misto' : pix > 0 ? 'pix' : 'dinheiro',
      pix, din, just: '', obs: ''
    });
  }

  saveDB();
  clearUF();
  renderUF();
  if (typeof renderDashboard === 'function') renderDashboard();
  showAlert('ufAlert');
}

function clearUF() {
  ['ufNome', 'ufTel', 'ufTotal', 'ufPix', 'ufDin', 'ufObs'].forEach(f => {
    const e = document.getElementById(f);
    if (e) e.value = '';
  });
  const uniEl = document.getElementById('ufUniNome');
  if (uniEl) uniEl.value = 'Uniforme Festividade';
  document.getElementById('ufCalc').innerHTML = '';
  setDefaultDates(['ufData']);
}

function renderUF() {
  const cf = document.getElementById('ufFilter')?.value       || '';
  const sf = document.getElementById('ufStatusFilter')?.value || '';
  const tb = document.getElementById('ufTable');
  if (!tb) return;

  let data = [...DB.unifFest];
  if (cf) data = data.filter(r => r.cong === cf);
  if (sf) data = data.filter(r => r.status === sf);

  tb.innerHTML = data.map(r => `
    <tr>
      <td>${r.nome}</td>
      <td>${r.cong}</td>
      <td>${fmt(r.total)}</td>
      <td>${fmt(r.pix)}</td>
      <td>${fmt(r.din)}</td>
      <td style="color:#2ecc71;font-weight:700">${fmt(r.pg)}</td>
      <td style="color:var(--danger);font-weight:700">${fmt(r.pen)}</td>
      <td>${statusBadge(r.status)}</td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="delUF('${r.id}')">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>`).join('') ||
    '<tr><td colspan="9" style="text-align:center;color:var(--gray);">Nenhum registro</td></tr>';

  // Totalizadores
  const totalPrev = data.reduce((s, r) => s + r.total, 0);
  const totalPago = data.reduce((s, r) => s + r.pg,    0);
  const totalPend = data.reduce((s, r) => s + r.pen,   0);

  document.getElementById('ufTotals').innerHTML = `
    <div class="total-box"><label>Total Previsto</label><span>${fmt(totalPrev)}</span></div>
    <div class="total-box"><label>Total Recebido</label><span style="color:#2ecc71">${fmt(totalPago)}</span></div>
    <div class="total-box"><label>Total Pendente</label><span style="color:var(--danger)">${fmt(totalPend)}</span></div>
    <div class="total-box"><label>Pagas</label><span style="color:#2ecc71">${data.filter(r => r.status === 'pago').length}</span></div>
    <div class="total-box"><label>Parciais</label><span style="color:var(--warning)">${data.filter(r => r.status === 'parcial').length}</span></div>
    <div class="total-box"><label>Pendentes</label><span style="color:var(--danger)">${data.filter(r => r.status === 'pendente').length}</span></div>`;
}

function delUF(uid) {
  if (!confirm('Excluir este registro?')) return;
  DB.unifFest = DB.unifFest.filter(u => u.id !== uid);
  saveDB();
  renderUF();
}
