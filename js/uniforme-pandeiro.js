/* =============================================
   TESOURARIA UFADS — uniforme-pandeiro.js
   Controle de pagamentos do uniforme do pandeiro
   ============================================= */

function calcUP() {
  const t   = parseFloat(document.getElementById('upTotal').value) || 0;
  const p   = parseFloat(document.getElementById('upPix').value)   || 0;
  const d   = parseFloat(document.getElementById('upDin').value)   || 0;
  const pg  = p + d;
  const pen = Math.max(0, t - pg);

  document.getElementById('upCalc').innerHTML = `
    <div class="total-box"><label>Total Pago</label><span style="color:#2ecc71">${fmt(pg)}</span></div>
    <div class="total-box"><label>Pendente</label><span style="color:var(--danger)">${fmt(pen)}</span></div>`;
}

function saveUP() {
  const cong  = document.getElementById('upCong').value;
  const nome  = document.getElementById('upNome').value.trim();
  const total = parseFloat(document.getElementById('upTotal').value);

  if (!cong || !nome || !total) {
    showAlert('upErr', 'error', 'Preencha os campos obrigatórios.');
    return;
  }

  const pix = parseFloat(document.getElementById('upPix').value) || 0;
  const din = parseFloat(document.getElementById('upDin').value) || 0;
  const pg  = pix + din;

  if (pg > total) {
    showAlert('upErr', 'error', 'Valor pago não pode ser maior que o total.');
    return;
  }

  const pen     = total - pg;
  const status  = calcStatus(pg, total);
  const dataVal = document.getElementById('upData').value;

  const rec = {
    id: genId(), cong, nome, total, pix, din, pg, pen, status,
    data: dataVal,
    obs:  document.getElementById('upObs').value
  };

  DB.unifPand.push(rec);

  // Lançar no caixa
  if (pg > 0) {
    DB.caixa.push({
      id: genId(), tipo: 'entrada', data: dataVal,
      cat: 'Uniforme Pandeiro', valor: pg,
      desc: `Uniforme Pandeiro - ${nome}`,
      forma: pix > 0 && din > 0 ? 'misto' : pix > 0 ? 'pix' : 'dinheiro',
      pix, din, just: '', obs: ''
    });
  }

  saveDB();
  clearUP();
  renderUP();
  if (typeof renderDashboard === 'function') renderDashboard();
  showAlert('upAlert');
}

function clearUP() {
  ['upNome', 'upTotal', 'upPix', 'upDin', 'upObs'].forEach(f => {
    const e = document.getElementById(f);
    if (e) e.value = '';
  });
  document.getElementById('upCalc').innerHTML = '';
  setDefaultDates(['upData']);
}

function renderUP() {
  const cf = document.getElementById('upFilter')?.value       || '';
  const sf = document.getElementById('upStatusFilter')?.value || '';
  const tb = document.getElementById('upTable');
  if (!tb) return;

  let data = [...DB.unifPand];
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
        <button class="btn btn-danger btn-sm" onclick="delUP('${r.id}')">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>`).join('') ||
    '<tr><td colspan="9" style="text-align:center;color:var(--gray);">Nenhum registro</td></tr>';

  const totalPrev = data.reduce((s, r) => s + r.total, 0);
  const totalPago = data.reduce((s, r) => s + r.pg,    0);
  const totalPend = data.reduce((s, r) => s + r.pen,   0);

  document.getElementById('upTotals').innerHTML = `
    <div class="total-box"><label>Total Previsto</label><span>${fmt(totalPrev)}</span></div>
    <div class="total-box"><label>Total Recebido</label><span style="color:#2ecc71">${fmt(totalPago)}</span></div>
    <div class="total-box"><label>Total Pendente</label><span style="color:var(--danger)">${fmt(totalPend)}</span></div>`;
}

function delUP(uid) {
  if (!confirm('Excluir este registro?')) return;
  DB.unifPand = DB.unifPand.filter(u => u.id !== uid);
  saveDB();
  renderUP();
}
