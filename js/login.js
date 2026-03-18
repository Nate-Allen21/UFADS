/* =============================================
   TESOURARIA UFADS — login.js
   Autenticação do sistema
   ============================================= */

function doLogin() {
  const user = document.getElementById('loginUser').value.trim();
  const pass = document.getElementById('loginPass').value;

  if (user.toLowerCase() === 'rayssa' && pass === '123456') {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('appPage').style.display  = 'block';
    if (typeof initApp === 'function') initApp();
  } else {
    const errEl = document.getElementById('loginErr');
    errEl.style.display = 'block';
    setTimeout(() => (errEl.style.display = 'none'), 3000);
  }
}

function doLogout() {
  document.getElementById('appPage').style.display   = 'none';
  document.getElementById('loginPage').style.display = 'flex';
  document.getElementById('loginUser').value = '';
  document.getElementById('loginPass').value = '';
}

// Enter key no login
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const lp = document.getElementById('loginPage');
    if (lp && lp.style.display !== 'none') doLogin();
  }
});
