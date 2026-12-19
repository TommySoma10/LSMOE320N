/* ============ Mercato Vivo — campi numerici: punti delle migliaia automatici e importo leggibile ============ */
(function () {
  if (typeof document === 'undefined' || !window.HTMLInputElement) return;
  const proto = HTMLInputElement.prototype, nat = Object.getOwnPropertyDescriptor(proto, 'value');
  const split = (s, del) => {
    s = String(s == null ? '' : s).replace(/[^\d.,]/g, ''); let ip, dc = null;
    if (s.indexOf(',') >= 0) { const i = s.indexOf(','); ip = s.slice(0, i).replace(/\./g, ''); dc = s.slice(i + 1).replace(/[.,]/g, ''); }
    else if (del || s.indexOf('.') < 0 || (s.match(/\./g) || []).length > 1 || !/^\d*\.\d{1,2}$/.test(s)) ip = s.replace(/\./g, '');
    else { const i = s.lastIndexOf('.'); ip = s.slice(0, i).replace(/\./g, ''); dc = s.slice(i + 1).replace(/\./g, ''); }
    ip = ip.replace(/^0+(?=\d)/, ''); return { ip, dc };
  };
  const show = o => o.ip.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (o.dc !== null ? ',' + o.dc : '');
  const raw = o => o.ip + (o.dc !== null ? ',' + o.dc : '');
  const words = v => { if (!(v >= 1e4)) return ''; const f = x => x.toLocaleString('it-IT', { maximumFractionDigits: x >= 100 ? 0 : 2 }); return v >= 1e9 ? '= ' + f(v / 1e9) + ' miliardi' : v >= 1e6 ? '= ' + f(v / 1e6) + ' milioni' : '= ' + f(v / 1e3) + ' mila'; };
  const MON = /€|euro|importo|capital|prezz|cassa|offert|dividend|versa|stipend|budget|cifra|valore|liquid|investi|premio|costo|spesa|prestito|mutuo|finanz/i;
  const isMoney = el => { if (el.dataset.money !== undefined) return el.dataset.money !== '0'; if (/^(sh-n|dlen|dlex|wwn|ptopn|p-n|fsd)$/.test(el.id)) return false; if (/eur|amt|cap$|^ng-x|^hm-x|^hn-c|^lb-|^ln-|^o-px|px$/i.test(el.id)) return true; let n = el, t = ''; for (let i = 0; i < 3 && n && !t; i++) { let q = n.previousElementSibling; while (q && !t) { if (q.tagName === 'LABEL' || /\bf\b/.test(q.className || '')) t = q.textContent; q = q.previousElementSibling; } n = n.parentElement; } return MON.test(t) && !/azioni|numero|quant/i.test(t); };
  function hint(el) {
    let h = el._fh; if (!h) { h = el._fh = document.createElement('div'); h.className = 'note'; h.style.cssText = 'margin:2px 0 0;font-size:12px;min-height:0'; if (el.parentNode) el.parentNode.insertBefore(h, el.nextSibling); }
    const o = split(nat.get.call(el)), v = parseFloat(o.ip + (o.dc ? '.' + o.dc : '')); let t = words(v); if (isMoney(el) && v > 0) t = (v >= 1e4 ? t : '= ' + v.toLocaleString('it-IT', { maximumFractionDigits: 2 })) + ' €'; h.textContent = t;
  }
  function init(el) {
    if (el._fmt || el.type === 'range' || el.type === 'password' || el.dataset.nofmt !== undefined) return; el._fmt = 1;
    const cur = nat.get.call(el);
    Object.defineProperty(el, 'value', { configurable: true, get() { return raw(split(nat.get.call(this))); }, set(v) { nat.set.call(this, show(split(v))); if (this._fh) hint(this); } });
    nat.set.call(el, show(split(cur))); if (el.type === 'number') { try { el.type = 'text'; } catch (e) { } }
    if (raw(split(cur)).length >= 4) hint(el);
  }
  const sel = 'input[inputmode="numeric"],input[inputmode="decimal"]';
  function scan(root) { if (!root || !root.querySelectorAll) return; if (root.matches && root.matches(sel)) init(root); root.querySelectorAll(sel).forEach(init); }
  document.addEventListener('input', e => {
    const el = e.target; if (!el || !el.matches || !el.matches(sel)) return; if (!el._fmt) init(el);
    const txt = nat.get.call(el), pos = el.selectionStart, keep = (txt.slice(0, pos).match(/[\d,]/g) || []).length;
    const out = show(split(txt, /^delete/.test(e.inputType || ''))); if (out !== txt) { nat.set.call(el, out); let n = 0, k = 0; while (k < out.length && n < keep) { if (/[\d,]/.test(out[k])) n++; k++; } try { el.setSelectionRange(k, k); } catch (x) { } }
    hint(el);
  }, true);
  const mo = new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(n => { if (n.nodeType === 1) scan(n); }); });
  const go = () => { scan(document.body); mo.observe(document.body, { childList: true, subtree: true }); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();

