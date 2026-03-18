/* =============================================
   TESOURARIA UFADS — mulheres.js
   Módulo de cadastro de mulheres
   ============================================= */

function saveMul() {
  const nome = document.getElementById('mulNome').value.trim();
  const cong = document.getElementById('mulCong').value;

  if (!nome || !cong) { alert('Nome e congregação são obrigatórios.'); return; }

  DB.mulheres.push({
    id:   genId(),
    nome,
    cong,
    tel:  document.getElementById('mulTel').value.trim()
  });

  saveDB();
  document.getElementById('mulNome').value = '';
  document.getElementById('mulTel').value  = '';

  renderMul();
  showAlert('mulAlert');
}

function renderMul() {
  const filter = document.getElementById('mulFilter')?.value || '';
  const search = (document.getElementById('mulSearch')?.value || '').toLowerCase();
  const tb     = document.getElementById('mulTable');
  if (!tb) return;

  let data = DB.mulheres;
  if (filter) data = data.filter(m => m.cong === filter);
  if (search) data = data.filter(m => m.nome.toLowerCase().includes(search));

  tb.innerHTML = data.map((m, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${m.nome}</td>
      <td>${m.cong}</td>
      <td>${m.tel || '-'}</td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="delMul('${m.id}')">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>`).join('') ||
    '<tr><td colspan="5" style="text-align:center;color:var(--gray);">Nenhuma mulher cadastrada</td></tr>';
}

function delMul(mid) {
  if (!confirm('Excluir esta mulher?')) return;
  DB.mulheres = DB.mulheres.filter(m => m.id !== mid);
  saveDB();
  renderMul();
}
