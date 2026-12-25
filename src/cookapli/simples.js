/* Poelita — accompagnements simples (24/12/2026) : riz, pâtes, pommes de terre vapeur, salade verte, à faire le jour même.
   Ce ne sont pas des recettes du Livre : le planificateur les garde comme plats perso et les reconnaît à leur nom.
   25/12/2026 : seule source, partagée par le Batch, le planificateur et « Ton repas équilibré ».
   Images créées par IA (fournies par Olivier) : toujours affichées avec l'étiquette « image IA? ». */
(function () {
  var src = document.currentScript ? document.currentScript.src : location.href;
  /* achat : quantité pour 4 personnes (liste de courses du Batch) ; plus : compté dans les calories et le budget, sans être ajouté aux courses */
  var L = [
    { id: 'riz', n: 'Riz', emo: '🍚', achat: '240 g de riz', temps: '12 min', img: 'riz' },
    { id: 'pates', n: 'Pâtes', emo: '🍝', achat: '400 g de pâtes', temps: '10 min', img: 'pates' },
    { id: 'pdt', n: 'Pommes de terre vapeur', emo: '🥔', achat: '800 g de pommes de terre', temps: '20 min', img: 'pommes-de-terre' },
    { id: 'salade', n: 'Salade verte', emo: '🥗', achat: '1 salade verte', temps: '5 min', img: 'salade-verte', cru: true, plus: '3 c. à soupe d’huile', note: 'vinaigrette comprise' }
  ];
  L.forEach(function (s) {
    s.photo = new URL('simples/' + s.img + '.webp', src).href;
    /* même format qu'une fiche du Livre, pour CookCalc */
    s.fiche = { m: { pers: '4', prep: s.cru ? s.temps : '0 min', cuisson: s.cru ? '0 min' : s.temps, diff: 'Facile' }, ing: [s.achat].concat(s.plus || []).map(function (t) { return { t: t }; }) };
  });
  function trouver(nom) { nom = String(nom || '').trim(); return L.filter(function (s) { return s.n === nom; })[0] || null; }
  window.CookSimples = {
    trouver: trouver,
    /* ceux qui conviennent au profil (jamais de pâtes avec « sans gluten ») */
    liste: function (filtres) { return L.filter(function (s) { return !filtres || !filtres.length || !window.CookFiltres || CookFiltres.ok(s.n + ' , ' + s.achat, filtres); }); },
    /* adresse de la photo, ou '' si ce nom n'est pas un accompagnement simple */
    photo: function (nom) { var s = trouver(nom); return s ? s.photo : ''; }
  };
})();
