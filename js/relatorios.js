/* =============================================
   TESOURARIA UFADS — relatorios.js
   Geração de relatórios financeiros
   ============================================= */

function renderReport() {
  const de   = document.getElementById('rpDe').value;
  const ate  = document.getElementById('rpAte').value;
  const cong = document.getElementById('rpCong').value;

  // Filtrar caixa por período
  let cx = [...DB.caixa];
  if (de)  cx = cx.filter(r => r.data >= de);
  if (ate) cx = cx.filter(r => r.data <= ate);

  const ent = cx.filter(r => r.tipo === 'entrada').reduce((s, r) => s + r.valor, 0);
  const sai = cx.filter(r => r.tipo === 'saida').reduce((s, r) => s + r.valor, 0);
  const pix = cx.filter(r => r.tipo === 'entrada').reduce((s, r) => s + r.pix, 0);
  const din = cx.filter(r => r.tipo === 'entrada').reduce((s, r) => s + r.din, 0);

  // Filtrar uniformes por congregação
  let uf = [...DB.unifFest];
  let up = [...DB.unifPand];
  if (cong) { uf = uf.filter(r => r.cong === cong); up = up.filter(r => r.cong === cong); }

  // Filtrar vendas por período
  let vend = [...DB.vendas];
  if (de)  vend = vend.filter(r => r.data >= de);
  if (ate) vend = vend.filter(r => r.data <= ate);

  const saldo = ent - sai;

  document.getElementById('reportContent').innerHTML = `

    <!-- RESUMO GERAL -->
    <div class="report-section">
      <h3><i class="fas fa-chart-line"></i> Resumo Geral do Caixa</h3>
      <div class="report-summary">
        <div class="report-box"><div class="label">Total Entradas</div><div class="value" style="color:#2ecc71">${fmt(ent)}</div></div>
        <div class="report-box"><div class="label">Total Saídas</div><div class="value" style="color:var(--danger)">${fmt(sai)}</div></div>
        <div class="report-box"><div class="label">Saldo Final</div><div class="value" style="color:${saldo >= 0 ? '#2ecc71' : 'var(--danger)'}">
          ${fmt(saldo)}</div></div>
        <div class="report-box"><div class="label">Via PIX</div><div class="value" style="color:var(--sky)">${fmt(pix)}</div></div>
        <div class="report-box"><div class="label">Em Dinheiro</div><div class="value" style="color:var(--gold2)">${fmt(din)}</div></div>
      </div>
    </div>

    <!-- ENTRADAS -->
    <div class="report-section">
      <h3><i class="fas fa-arrow-up"></i> Entradas no Período</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Data</th><th>Categoria</th><th>Forma</th><th>Descrição</th><th>Valor</th></tr></thead>
          <tbody>
            ${cx.filter(r => r.tipo === 'entrada').map(r => `
              <tr>
                <td>${r.data}</td><td>${r.cat}</td>
                <td><span class="badge badge-info">${r.forma}</span></td>
                <td>${r.desc}</td>
                <td style="color:#2ecc71;font-weight:700">+${fmt(r.valor)}</td>
              </tr>`).join('') ||
              '<tr><td colspan="5" style="text-align:center;color:var(--gray);">Sem entradas</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <!-- SAÍDAS -->
    <div class="report-section">
      <h3><i class="fas fa-arrow-down"></i> Saídas (com Justificativa)</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Data</th><th>Categoria</th><th>Valor</th><th>Descrição</th><th>Justificativa</th></tr></thead>
          <tbody>
            ${cx.filter(r => r.tipo === 'saida').map(r => `
              <tr>
                <td>${r.data}</td><td>${r.cat}</td>
                <td style="color:var(--danger);font-weight:700">-${fmt(r.valor)}</td>
                <td>${r.desc}</td><td>${r.just || '-'}</td>
              </tr>`).join('') ||
              '<tr><td colspan="5" style="text-align:center;color:var(--gray);">Sem saídas</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <!-- UNIFORME FESTIVIDADE -->
    <div class="report-section">
      <h3><i class="fas fa-tshirt"></i> Uniforme Festividade</h3>
      <div class="report-summary">
        <div class="report-box"><div class="label">Total Prev.</div><div class="value">${fmt(uf.reduce((s,r)=>s+r.total,0))}</div></div>
        <div class="report-box"><div class="label">Arrecadado</div><div class="value" style="color:#2ecc71">${fmt(uf.reduce((s,r)=>s+r.pg,0))}</div></div>
        <div class="report-box"><div class="label">Pendente</div><div class="value" style="color:var(--danger)">${fmt(uf.reduce((s,r)=>s+r.pen,0))}</div></div>
        <div class="report-box"><div class="label">Pagas</div><div class="value">${uf.filter(r=>r.status==='pago').length}</div></div>
        <div class="report-box"><div class="label">Parciais</div><div class="value" style="color:var(--warning)">${uf.filter(r=>r.status==='parcial').length}</div></div>
        <div class="report-box"><div class="label">Pendentes</div><div class="value" style="color:var(--danger)">${uf.filter(r=>r.status==='pendente').length}</div></div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Nome</th><th>Congregação</th><th>Total</th><th>Pago</th><th>Pendente</th><th>Status</th></tr></thead>
          <tbody>
            ${uf.map(r => `
              <tr>
                <td>${r.nome}</td><td>${r.cong}</td><td>${fmt(r.total)}</td>
                <td>${fmt(r.pg)}</td><td>${fmt(r.pen)}</td>
                <td>${statusBadge(r.status)}</td>
              </tr>`).join('') ||
              '<tr><td colspan="6" style="text-align:center;color:var(--gray);">Sem registros</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <!-- UNIFORME PANDEIRO -->
    <div class="report-section">
      <h3><i class="fas fa-drum"></i> Uniforme Pandeiro</h3>
      <div class="report-summary">
        <div class="report-box"><div class="label">Total Prev.</div><div class="value">${fmt(up.reduce((s,r)=>s+r.total,0))}</div></div>
        <div class="report-box"><div class="label">Arrecadado</div><div class="value" style="color:#2ecc71">${fmt(up.reduce((s,r)=>s+r.pg,0))}</div></div>
        <div class="report-box"><div class="label">Pendente</div><div class="value" style="color:var(--danger)">${fmt(up.reduce((s,r)=>s+r.pen,0))}</div></div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Nome</th><th>Congregação</th><th>Total</th><th>Pago</th><th>Pendente</th><th>Status</th></tr></thead>
          <tbody>
            ${up.map(r => `
              <tr>
                <td>${r.nome}</td><td>${r.cong}</td><td>${fmt(r.total)}</td>
                <td>${fmt(r.pg)}</td><td>${fmt(r.pen)}</td>
                <td>${statusBadge(r.status)}</td>
              </tr>`).join('') ||
              '<tr><td colspan="6" style="text-align:center;color:var(--gray);">Sem registros</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <!-- VENDAS -->
    <div class="report-section">
      <h3><i class="fas fa-store"></i> Vendas e Arrecadações</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Data</th><th>Produto</th><th>Qtd</th><th>Unit.</th><th>Total</th><th>Forma</th></tr></thead>
          <tbody>
            ${vend.map(r => `
              <tr>
                <td>${r.data}</td><td>${r.nome}</td><td>${r.qtd}</td>
                <td>${fmt(r.unit)}</td>
                <td style="color:#2ecc71;font-weight:700">${fmt(r.total)}</td>
                <td><span class="badge badge-info">${r.forma}</span></td>
              </tr>`).join('') ||
              '<tr><td colspan="6" style="text-align:center;color:var(--gray);">Sem vendas</td></tr>'}
          </tbody>
        </table>
      </div>
      <div class="total-row" style="margin-top:12px;">
        <div class="total-box">
          <label>Total Vendas</label>
          <span style="color:#2ecc71">${fmt(vend.reduce((s,r)=>s+r.total,0))}</span>
        </div>
      </div>
    </div>`;
}

function printReport() {
  window.print();
}
