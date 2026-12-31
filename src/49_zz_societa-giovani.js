
/* ================= SOCIETÀ APPENA FONDATE O COMPRATE (ext 52, v3.43) =================
   Una società appena nata valeva già i guadagni previsti: si poteva fondarla e rivenderla lo stesso giorno guadagnando fino al 23%, o comprarne una, cambiare i prezzi e rivenderla.
   Ora si segna il valore di partenza (quello che è stato costruito, o il valore al momento dell'acquisto) e quello in più si conquista in dodici mesi di attività (vedi companyEquity). */
(function () {
  const GP = M.Game.prototype;
  for (const k of ['createCompany', 'buyOffer', 'buyOfferInto', 'holdBuy', 'offerBid', 'rvBuy', 'ctlAbsorb']) {
    const f = GP[k]; if (!f) throw new Error('manca ' + k);
    GP[k] = function () {
      if (this.st.ext < 52) return f.apply(this, arguments); const A = new Set(this.p.companies.map(c => c.id)), r = f.apply(this, arguments);
      for (const c of this.p.companies) if (!A.has(c.id) && !c.v0) c.v0 = [Math.round(k === 'createCompany' ? c.book : Math.max(.35 * c.book, c.ebA * this.companyMult(c))), this.w.day, Math.round(c.book)]; return r;
    };
  }
})();
