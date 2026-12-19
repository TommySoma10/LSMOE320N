
/* rete di sicurezza: se qualcosa si rompe mostra dove, così si può correggere */
window.addEventListener('error', function (ev) {
  try { var st = ((ev.error && ev.error.stack) || '').split('\n').slice(0, 4).join('\n'), d = document.getElementById('errbox');
    if (!d) { d = document.createElement('div'); d.id = 'errbox'; d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;background:#2a1010;color:#ffd7d7;font:11px/1.35 monospace;padding:8px 10px;border-radius:8px;white-space:pre-wrap;max-height:30vh;overflow:auto'; d.onclick = function () { d.remove(); }; document.body.appendChild(d); }
    d.textContent = 'Errore: ' + ev.message + '\n' + st + '\n(tocca per chiudere e mandami questo testo)'; } catch (e) {}
});

'use strict';
