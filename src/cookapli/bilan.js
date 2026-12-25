/* Poelita — bilan d'un repas (25/12/2026) : calories et budget de tous ses plats, par personne, à titre indicatif.
   Partagé par le planificateur, le Batch cooking et « Ton repas équilibré ».
   plats = [{ n: nom, kc: calories par personne (0 = inconnu), bu: résultat de CookCalc.budget (null = inconnu) }].
   Un plat sans estimation n'est jamais compté pour zéro en silence : il est nommé sous le total. */
(function () {
  /* euros par personne pour un repas entier (une recette seule : 1,50 € et 3 €, voir budget.js) */
  var SEUILS = [3, 6], MOTS = ['Petit budget', 'Budget moyen', 'Plus cher'];
  function total(plats) {
    var t = { kc: 0, pp: 0, niv: null, sansKc: [], sansBu: [] }, max = 0, prix = !!(window.CookBudget && CookBudget.pret());
    plats.forEach(function (p) {
      if (p.kc) t.kc += p.kc; else t.sansKc.push(p.n);
      if (p.bu && p.bu.niv) { t.pp += p.bu.pp; max = Math.max(max, p.bu.niv.n); } else if (prix) t.sansBu.push(p.n);
    });
    /* jamais en dessous du plat le plus cher : ajouter une salade ne fait pas baisser l'icône */
    if (max) { var n = Math.max(max, t.pp < SEUILS[0] ? 1 : t.pp < SEUILS[1] ? 2 : 3); t.niv = { n: n, s: '€€€'.slice(0, n), t: MOTS[n - 1] }; }
    return t;
  }
  /* « Sans compter : Mon gratin, Tarte maison (budget) » ; '' si tout est compté */
  function manque(t) {
    var L = t.sansKc.map(function (n) { return t.sansBu.indexOf(n) >= 0 || !t.niv ? n : n + ' (calories)'; })
      .concat(t.sansBu.filter(function (n) { return t.sansKc.indexOf(n) < 0; }).map(function (n) { return n + ' (budget)'; }));
    return L.length ? 'Sans compter : ' + L.join(', ') : '';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* court : l'icône seule, pour tenir sur une ligne au téléphone */
  function pastilleBudget(t, court) { return t.niv ? '<span class="pill vg-bu' + t.niv.n + '" title="' + t.niv.t + '"' + (court ? ' role="img" aria-label="' + t.niv.t + '"' : '') + '>' + t.niv.s + (court ? '' : ' · ' + t.niv.t) + '</span>' : ''; }
  var css = '.bilan{margin:10px 0 0;background:#fff;border-radius:14px;padding:9px 12px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;box-shadow:0 1px 4px rgba(15,107,120,.12)}' +
    '.bilan b{flex:1 1 0;min-width:0;font-weight:800;color:#0b4f59;line-height:1.2}.bilan b small{font-weight:700;font-size:.8rem;color:#3d5559;display:block}' +
    '.bilan .pill{font-size:.88rem;padding:4px 9px}.bilan .sans{flex:1 0 100%;font-size:.85rem;font-weight:700;color:#3d5559;line-height:1.3;overflow-wrap:anywhere}';
  function html(plats) {
    if (!plats.length) return '';
    if (!document.getElementById('bilanCss')) { var st = document.createElement('style'); st.id = 'bilanCss'; st.textContent = css; document.head.appendChild(st); }
    var t = total(plats), m = manque(t);
    return '<div class="bilan"><b>Bilan du repas <small>par personne</small></b>' +
      (t.kc ? '<span class="pill vg-kc">≈ ' + t.kc + ' kcal</span>' : '') + pastilleBudget(t, true) +
      (!t.kc && !t.niv ? '<span class="sans">Pas encore d’estimation pour ce repas.</span>' : m ? '<span class="sans">' + esc(m) + '</span>' : '') + '</div>';
  }
  window.CookBilan = { total: total, manque: manque, pastilleBudget: pastilleBudget, html: html };
})();
