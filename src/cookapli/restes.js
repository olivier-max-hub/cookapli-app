/* Cookapli — restes d'une recette (15/12/2026) : repère ce qu'une recette laisse de côté (ex. jaunes sans les blancs)
   et propose la fiche Anti-gaspi dédiée. Partagé : une seule table RESTES pour toute l'appli.
   Ajouter un cas = une ligne dans RESTES (fiche = id d'une fiche de cookapli/anti-gaspi.html). */
(function () {
  var norm = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').toLowerCase(); };
  var RESTES = [
    { si: /\bjaunes? d'?\s?oeufs?/, sauf: /\bblancs?\b/, x: "blancs d'œufs", fiche: 'blanc-oeuf' },
    { si: /\bblancs? d'?\s?oeufs?/, sauf: /\bjaunes?\b/, x: "jaunes d'œufs", fiche: 'jaune-oeuf' }
  ];
  /* f = fiche du cache (ing[{t}], steps[{t}]) ; renvoie [{x, fiche}] */
  function detecter(f) {
    if (!f) return [];
    var ing = norm((f.ing || []).map(function (i) { return i && i.t; }).join(' \n ')).replace(/[’`]/g, "'");
    var tout = ing + ' ' + norm((f.steps || []).map(function (s) { return s && s.t; }).join(' \n ')).replace(/[’`]/g, "'");
    return RESTES.filter(function (r) { return r.si.test(ing) && !r.sauf.test(tout); });
  }
  /* bloc à afficher sous la recette ; base = chemin vers cookapli/ depuis la page */
  function bloc(f, base) {
    var l = detecter(f); if (!l.length) return null;
    var d = document.createElement('div'); d.className = 'freste';
    d.innerHTML = l.map(function (r) {
      return '<p>♻️ Pour l’utilisation des ' + r.x + ' restants, n’oublie pas de visiter la page <a href="' + (base || '../cookapli/') + 'anti-gaspi.html#' + r.fiche + '">Anti-gaspi</a>.</p>';
    }).join('');
    return d;
  }
  window.CookRestes = { detecter: detecter, bloc: bloc };
})();
