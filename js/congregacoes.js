/* =============================================
   TESOURARIA UFADS — congregacoes.js
   Módulo de congregações
   ============================================= */

function saveCong() {
  const nome = document.getElementById('congNome').value.trim();
  if (!nome) { alert('Nome da congregação é obrigatório.'); return; }

  DB.congs.push({
    id:     genId(),
    nome,
    cidade: document.getElementById('congCidade').value.trim(),
    resp:   document.getElementById('congResp').value.trim()
  });

  saveDB();
  document.getElementById('congNome').value   = '';
  document.getElementById('congCidade').value = '';
  document.getElementById('congResp').value   = '';

  renderCong();
  populateCongSelects(
    ['mulCong', 'ufCong', 'upCong'],
    ['mulFilter', 'ufFilter', 'upFilter', 'rpCong']
  );
  showAlert('congAlert');
}

function renderCong() {
  const tb = document.getElementById('congTable');
  if (!tb) return;

  tb.innerHTML = DB.congs.map((c, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${c.nome}</td>
      <td>${c.cidade || '-'}</td>
      <td>${c.resp || '-'}</td>
      <td>${DB.mulheres.filter(m => m.cong === c.nome).length}</td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="delCong('${c.id}')">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>`).join('') ||
    '<tr><td colspan="6" style="text-align:center;color:var(--gray);">Nenhuma congregação cadastrada</td></tr>';
}

function delCong(cid) {
  if (!confirm('Excluir esta congregação?')) return;
  DB.congs = DB.congs.filter(c => c.id !== cid);
  saveDB();
  renderCong();
}
