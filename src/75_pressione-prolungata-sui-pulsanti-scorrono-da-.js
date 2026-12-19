/* ============ pressione prolungata sui pulsanti − / + : scorrono da soli, sempre più veloci ============ */
(function () {
  if (typeof document === 'undefined') return;
  const st = document.createElement('style'); st.textContent = '.step button{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}'; document.head.appendChild(st);
  let tm = null, iv = null, sel = '', n = 0, swallow = 0;
  const q = el => 'button' + Object.keys(el.dataset).map(k => '[data-' + k.replace(/[A-Z]/g, c => '-' + c.toLowerCase()) + '="' + String(el.dataset[k]).replace(/"/g, '\\"') + '"]').join('');
  const stop = () => { clearTimeout(tm); clearInterval(iv); tm = iv = null; };
  const tick = () => { const b = document.querySelector(sel); if (!b || b.disabled) { stop(); return; } n++; b.click(); if (n === 8 || n === 20) { clearInterval(iv); iv = setInterval(tick, n === 8 ? 70 : 40); } };
  document.addEventListener('pointerdown', e => {
    const b = e.target && e.target.closest ? e.target.closest('.step button') : null; if (!b || e.button > 0) return; stop(); sel = q(b); n = 0;
    tm = setTimeout(() => { swallow = Date.now() + 600; tick(); iv = setInterval(tick, 130); }, 380);
  }, true);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => document.addEventListener(t, e => { if (tm || iv) { const was = !!iv; stop(); if (was) swallow = Date.now() + 400; } }, true));
  document.addEventListener('click', e => { if (swallow > Date.now() && !e.isTrusted === false && e.target.closest && e.target.closest('.step button')) { e.stopPropagation(); e.preventDefault(); swallow = 0; } }, true);
  document.addEventListener('contextmenu', e => { if (e.target && e.target.closest && e.target.closest('.step button')) e.preventDefault(); }, true);
})();

