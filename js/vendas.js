/* =============================================
   TESOURARIA UFADS — vendas.js
   Módulo de vendas e arrecadações
   ============================================= */

function calcVd() {
  const q = parseFloat(document.getElementById('vdQtd').value)  || 0;
  const u = parseFloat(document.getElementById('vdUnit').value) || 0;
  document.getElementById('vdCalc').innerHTML =
    `<div class="total-box"><label>Total Arrecadado</label><span style="color:#2ecc71">${fmt(q * u)}</span></div>`;
}

function saveVd() {
  const data = document.getElementById('vdData').value;
  const prod = document.getElementById('vdProd').value;
  const prodOut = document.getElementById('vdProdOut').value.trim();
  const qtd  = parseInt(document.getElementById('vdQtd').value);
  const unit = parseFloat(document.getElementById('vdUnit').value);

  if (!data || !qtd || !unit) {
    showAlert('vdErr', 'error', 'Preencha os campos obrigatórios.');
    return;
  }

  const nome  = prod === 'Outro' && prodOut ? prodOut : prod;
  const total = qtd * unit;
  const forma = document.getElementById('vdForma').value;

  const rec = {
    id: genId(), data, nome, qtd, unit, total, forma,
    obs: document.getElementById('vdObs').value
  };

  DB.vendas.push(rec);

  // Lançar no caixa
  DB.caixa.push({
    id: genId(), tipo: 'entrada', data,
    cat:   'Venda de ' + nome,
    valor: total,
    desc:  `Venda de ${nome} (${qtd} un.)`,
    forma,
    pix:   forma === 'pix'      ? total : 0,
    din:   forma === 'dinheiro' ? total : 0,
    just: '', obs: ''
  });

  saveDB();
  clearVd();
  renderVd();
  if (typeof renderDashboard === 'function') renderDashboard();
  showAlert('vdAlert');
}

function clearVd() {
  ['vdQtd', 'vdUnit', 'vdProdOut', 'vdObs'].forEach(f => {
    const e = document.getElementById(f);
    if (e) e.value = '';
  });
  document.getElementById('vdCalc').innerHTML = '';
  setDefaultDates(['vdData']);
}

function renderVd() {
  const tb = document.getElementById('vdTable');
  if (!tb) return;

  const data = [...DB.vendas].reverse();

  tb.innerHTML = data.map(r => `
    <tr>
      <td>${r.data}</td>
      <td>${r.nome}</td>
      <td>${r.qtd}</td>
      <td>${fmt(r.unit)}</td>
      <td style="color:#2ecc71;font-weight:700">${fmt(r.total)}</td>
      <td><span class="badge badge-info">${r.forma}</span></td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="delVd('${r.id}')">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>`).join('') ||
    '<tr><td colspan="7" style="text-align:center;color:var(--gray);">Nenhuma venda registrada</td></tr>';

  const totVd = data.reduce((s, r) => s + r.total, 0);
  document.getElementById('vdTotals').innerHTML =
    `<div class="total-box"><label>Total Arrecadado</label>
      <span style="color:#2ecc71;font-size:1.3rem">${fmt(totVd)}</span>
    </div>`;
}

function delVd(vid) {
  if (!confirm('Excluir esta venda?')) return;
  DB.vendas = DB.vendas.filter(v => v.id !== vid);
  saveDB();
  renderVd();
  if (typeof renderDashboard === 'function') renderDashboard();
}
