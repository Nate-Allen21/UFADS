/* =============================================
   TESOURARIA UFADS — caixa.js
   Controle de entradas e saídas do caixa
   ============================================= */

const CAT_ENTRADA = [
  'Uniforme Festividade', 'Uniforme Pandeiro',
  'Venda de Pamonha', 'Venda de Pão',
  'Oferta', 'Contribuição', 'Outro'
];

const CAT_SAIDA = [
  'Compra de Tecido', 'Compra de Material',
  'Pagamento de Decoração', 'Ajuda Financeira',
  'Transporte', 'Alimentação', 'Outro'
];

function updateCatOptions() {
  const tipo = document.getElementById('cxTipo')?.value || 'entrada';
  const cats = tipo === 'entrada' ? CAT_ENTRADA : CAT_SAIDA;
  const sel  = document.getElementById('cxCat');
  if (!sel) return;
  sel.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
}

function toggleJust() {
  updateCatOptions();
  const isSaida = document.getElementById('cxTipo').value === 'saida';
  document.getElementById('cxJustField').style.display = isSaida ? 'block' : 'none';
}

function toggleMisto() {
  const isMisto = document.getElementById('cxForma').value === 'misto';
  document.getElementById('cxPixField').style.display = isMisto ? 'block' : 'none';
  document.getElementById('cxDinField').style.display = isMisto ? 'block' : 'none';
}

function saveCx() {
  const tipo  = document.getElementById('cxTipo').value;
  const data  = document.getElementById('cxData').value;
  const cat   = document.getElementById('cxCat').value;
  const valor = parseFloat(document.getElementById('cxValor').value);
  const desc  = document.getElementById('cxDesc').value.trim();
  const forma = document.getElementById('cxForma').value;
  const just  = document.getElementById('cxJust').value.trim();

  // Validações
  if (!data || !cat || !valor || !desc) {
    showAlert('cxErr', 'error', 'Preencha todos os campos obrigatórios.');
    return;
  }
  if (tipo === 'saida' && !just) {
    showAlert('cxErr', 'error', 'Justificativa é obrigatória para saídas!');
    return;
  }

  // Cálculo PIX / Dinheiro
  let pix = 0, din = 0;
  if (forma === 'misto') {
    pix = parseFloat(document.getElementById('cxPix').value) || 0;
    din = parseFloat(document.getElementById('cxDin').value) || 0;
  } else if (forma === 'pix') {
    pix = valor;
  } else {
    din = valor;
  }

  DB.caixa.push({
    id: genId(), tipo, data, cat, valor, desc, forma, pix, din, just,
    obs: document.getElementById('cxObs').value
  });

  saveDB();
  clearCx();
  renderCx();
  if (typeof renderDashboard === 'function') renderDashboard();
  showAlert('cxAlert');
}

function clearCx() {
  ['cxDesc', 'cxJust', 'cxObs', 'cxValor', 'cxPix', 'cxDin'].forEach(f => {
    const e = document.getElementById(f);
    if (e) e.value = '';
  });
  document.getElementById('cxTipo').value  = 'entrada';
  document.getElementById('cxForma').value = 'pix';
  updateCatOptions();
  toggleMisto();
  setDefaultDates(['cxData']);
}

function renderCx() {
  const tf  = document.getElementById('cxFilterTipo')?.value || '';
  const de  = document.getElementById('cxFilterDe')?.value  || '';
  const ate = document.getElementById('cxFilterAte')?.value || '';
  const tb  = document.getElementById('cxTable');
  if (!tb) return;

  let data = [...DB.caixa].reverse();
  if (tf)  data = data.filter(r => r.tipo === tf);
  if (de)  data = data.filter(r => r.data >= de);
  if (ate) data = data.filter(r => r.data <= ate);

  tb.innerHTML = data.map(r => `
    <tr>
      <td>${r.data}</td>
      <td><span class="badge ${r.tipo === 'entrada' ? 'badge-success' : 'badge-danger'}">
        ${r.tipo === 'entrada' ? 'Entrada' : 'Saída'}
      </span></td>
      <td>${r.cat}</td>
      <td>${r.desc}</td>
      <td><span class="badge badge-info">${r.forma}</span></td>
      <td style="font-weight:700;color:${r.tipo === 'entrada' ? '#2ecc71' : 'var(--danger)'}">
        ${r.tipo === 'entrada' ? '+' : '-'}${fmt(r.valor)}
      </td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="delCx('${r.id}')">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>`).join('') ||
    '<tr><td colspan="7" style="text-align:center;color:var(--gray);">Nenhuma movimentação</td></tr>';

  // Totalizadores
  const ent = data.filter(r => r.tipo === 'entrada').reduce((s, r) => s + r.valor, 0);
  const sai = data.filter(r => r.tipo === 'saida').reduce((s, r) => s + r.valor, 0);
  const sal = ent - sai;

  document.getElementById('cxTotals').innerHTML = `
    <div class="total-box"><label>Entradas</label><span style="color:#2ecc71">${fmt(ent)}</span></div>
    <div class="total-box"><label>Saídas</label><span style="color:var(--danger)">${fmt(sai)}</span></div>
    <div class="total-box"><label>Saldo</label>
      <span style="color:${sal >= 0 ? '#2ecc71' : 'var(--danger)'}">${fmt(sal)}</span>
    </div>`;
}

function delCx(cid) {
  if (!confirm('Excluir esta movimentação?')) return;
  DB.caixa = DB.caixa.filter(c => c.id !== cid);
  saveDB();
  renderCx();
  if (typeof renderDashboard === 'function') renderDashboard();
}
