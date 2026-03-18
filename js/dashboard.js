/* =============================================
   TESOURARIA UFADS — dashboard.js
   Dashboard e gráficos
   ============================================= */

let chartPieInst = null;
let chartBarInst = null;

function renderDashboard() {
  const ent  = DB.caixa.filter(r => r.tipo === 'entrada').reduce((s, r) => s + r.valor, 0);
  const sai  = DB.caixa.filter(r => r.tipo === 'saida').reduce((s, r) => s + r.valor, 0);
  const pix  = DB.caixa.filter(r => r.tipo === 'entrada').reduce((s, r) => s + r.pix, 0);
  const din  = DB.caixa.filter(r => r.tipo === 'entrada').reduce((s, r) => s + r.din, 0);
  const vend = DB.vendas.reduce((s, r) => s + r.total, 0);
  const unif = DB.unifFest.reduce((s, r) => s + r.pg, 0) + DB.unifPand.reduce((s, r) => s + r.pg, 0);

  const pendFest = DB.unifFest.filter(r => r.status !== 'pago').length;
  const pendPand = DB.unifPand.filter(r => r.status !== 'pago').length;
  const parcFest = DB.unifFest.filter(r => r.status === 'parcial').length;
  const parcPand = DB.unifPand.filter(r => r.status === 'parcial').length;

  const saldo = ent - sai;
  const saldoColor = saldo >= 0 ? '#2ecc71' : 'var(--danger)';

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card">
      <div class="icon icon-green"><i class="fas fa-arrow-up"></i></div>
      <div class="label">Total Entradas</div>
      <div class="value">${fmt(ent)}</div>
    </div>
    <div class="stat-card">
      <div class="icon icon-red"><i class="fas fa-arrow-down"></i></div>
      <div class="label">Total Saídas</div>
      <div class="value">${fmt(sai)}</div>
    </div>
    <div class="stat-card">
      <div class="icon icon-blue"><i class="fas fa-wallet"></i></div>
      <div class="label">Saldo do Caixa</div>
      <div class="value" style="color:${saldoColor}">${fmt(saldo)}</div>
    </div>
    <div class="stat-card">
      <div class="icon icon-blue"><i class="fas fa-mobile-alt"></i></div>
      <div class="label">Via PIX</div>
      <div class="value">${fmt(pix)}</div>
    </div>
    <div class="stat-card">
      <div class="icon icon-gold"><i class="fas fa-money-bill-wave"></i></div>
      <div class="label">Em Dinheiro</div>
      <div class="value">${fmt(din)}</div>
    </div>
    <div class="stat-card">
      <div class="icon icon-teal"><i class="fas fa-store"></i></div>
      <div class="label">Arrecad. Vendas</div>
      <div class="value">${fmt(vend)}</div>
    </div>
    <div class="stat-card">
      <div class="icon icon-purple"><i class="fas fa-tshirt"></i></div>
      <div class="label">Arrecad. Uniformes</div>
      <div class="value">${fmt(unif)}</div>
    </div>
    <div class="stat-card">
      <div class="icon icon-blue"><i class="fas fa-users"></i></div>
      <div class="label">Mulheres</div>
      <div class="value">${DB.mulheres.length}</div>
    </div>
    <div class="stat-card">
      <div class="icon icon-red"><i class="fas fa-clock"></i></div>
      <div class="label">Pag. Pendentes</div>
      <div class="value">${pendFest + pendPand}</div>
    </div>
    <div class="stat-card">
      <div class="icon icon-gold"><i class="fas fa-exclamation-circle"></i></div>
      <div class="label">Pag. Parciais</div>
      <div class="value">${parcFest + parcPand}</div>
    </div>`;

  renderCharts(pix, din, ent - pix - din);
}

function renderCharts(pix, din, outro) {
  // Pie — forma de pagamento
  const pieCtx = document.getElementById('chartPie')?.getContext('2d');
  if (pieCtx) {
    if (chartPieInst) chartPieInst.destroy();
    chartPieInst = new Chart(pieCtx, {
      type: 'doughnut',
      data: {
        labels: ['PIX', 'Dinheiro', 'Misto/Outro'],
        datasets: [{
          data: [pix, din, Math.abs(outro)],
          backgroundColor: ['#2251c5', '#d4a843', '#3b7dd8'],
          borderWidth: 0
        }]
      },
      options: {
        plugins: {
          legend: { labels: { color: '#8899bb', font: { family: 'Nunito' } } }
        },
        cutout: '65%'
      }
    });
  }

  // Bar — últimas movimentações
  const barCtx = document.getElementById('chartBar')?.getContext('2d');
  if (barCtx) {
    if (chartBarInst) chartBarInst.destroy();
    const last   = DB.caixa.slice(-12);
    const labels = last.map(r => r.data.split('-').slice(1).join('/'));
    const vals   = last.map(r => r.tipo === 'entrada' ? r.valor : -r.valor);
    const colors = vals.map(v => v >= 0 ? 'rgba(39,174,96,.7)' : 'rgba(231,76,60,.7)');

    chartBarInst = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{ data: vals, backgroundColor: colors, borderRadius: 6 }]
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          y: {
            ticks: { color: '#8899bb', callback: v => 'R$' + v },
            grid: { color: 'rgba(255,255,255,0.05)' }
          },
          x: { ticks: { color: '#8899bb' }, grid: { display: false } }
        }
      }
    });
  }
}
