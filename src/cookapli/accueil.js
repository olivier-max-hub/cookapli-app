/* Poelita — accueil personnalisable : un profil de base + des options (Je débute, Petit budget, Équilibre alimentaire) (partagé par index.html et perso.html)
   Chaque bloc de l'accueil a un identifiant. Un profil = une liste de blocs affichés, dans l'ordre.
   Le réglage de l'utilisateur est gardé sur son téléphone (localStorage « cookapli.accueil »).
   « Besoin d'inspiration ? » (carrousel) est dans tous les profils.
   Ajouter un bloc plus tard : l'ajouter à BLOCS avec « depuis » (numéro de version Poelita) et,
   si besoin, dans les profils qui l'affichent par défaut. Il sera annoncé sur l'accueil (« Nouveau »). */
(function () {
  var BLOCS = [
    { id: 'reserves', href: '../friscan/#frigo', n: 'Mes réserves', sel: '#t-have', depuis: 1 },
    { id: 'quecuisiner', href: '../recettes/#possibles', n: 'Des recettes pour toi', sel: '#t-cook', depuis: 1 },
    { id: 'planif', href: 'planning.html', n: 'Planificateur semaine', sel: '#t-planif', depuis: 92 },
    { id: 'chrono', href: '../friscan/#chrono', n: '30 min chrono', sel: '#t-chrono', depuis: 1 },
    { id: 'antigaspi', href: 'anti-gaspi.html', n: 'Anti-gaspi', sel: '#t-gaspi', depuis: 1 },
    { id: 'calendrier', href: 'saisons.html', n: 'Calendrier des saisons', sel: '#t-saisons', depuis: 116 },
    { id: 'courses', href: 'courses.html', n: 'Courses auto', sel: '#t-courses', depuis: 1 },
    { id: 'equilibre', href: '../recettes/#equilibre', n: 'Ton repas équilibré', sel: '#t-equilibre', depuis: 1 },
    { id: 'livre', href: '../recettes/', n: 'Livre de recettes', sel: '#t-recettes', depuis: 1 },
    { id: 'batch', n: 'Batch cooking 3h', sel: 'section.batch', grand: 1, depuis: 1 },
    { id: 'saison', href: './#s-season', n: 'De saison ce mois-ci', sel: '#s-season', grand: 1, depuis: 1 },
    { id: 'inspiration', href: './#s-ideas', n: "Besoin d'inspiration ?", sel: '#s-ideas', grand: 1, depuis: 1 }
  ];
  /* Un seul profil de base (décembre 2026) : les anciens profils deviennent des options cumulables.
     Les formules payantes (Poelita+, Premium) viendront s'ajouter par-dessus. */
  /* 13/12/2026 : le profil de base contient tous les outils gratuits (Anti-gaspi compris) ; les options Poelita+ et Premium
     (Ton repas équilibré, Planificateur, Calendrier des saisons, Batch cooking) se cochent ou se décochent dans Mes outils ;
     elles sont cochées au départ (raccourcis de l'accueil, avec leur couronne).
     Plus de bloc « Bientôt » : un nouvel outil est annoncé par la newsletter puis par un message dans l'appli. */
  var BASE = ['reserves', 'quecuisiner', 'chrono', 'courses', 'livre', 'antigaspi', 'inspiration', 'equilibre', 'planif', 'calendrier', 'batch'];
  var PROFILS = [
    { id: 'base', n: 'Mon profil', sub: 'Tous les outils essentiels de Poelita', blocs: BASE }
  ];
  var OPTIONS = [
    { id: 'debutant', n: 'Je débute', sub: 'Des recettes simples et rapides d\'abord' },
    { id: 'budget', n: 'Petit budget', sub: 'Les recettes les moins chères d\'abord' },
    { id: 'equilibre', n: 'Équilibre alimentaire', sub: 'Les recettes les plus légères d\'abord' }
  ];
  /* anciens profils → profil de base + l'option correspondante */
  var ANCIENS = { famille: {}, tout: {}, debutant: { debutant: true }, antigaspi: { budget: true }, equilibre: { equilibre: true } };
  var CLE = 'cookapli.accueil';

  function bloc(id) { for (var i = 0; i < BLOCS.length; i++) if (BLOCS[i].id === id) return BLOCS[i]; return null; }
  function profil(id) { for (var i = 0; i < PROFILS.length; i++) if (PROFILS[i].id === id) return PROFILS[i]; return null; }
  /* blocs d'un profil : ceux du profil d'abord (affichés), puis les autres (masqués) */
  function preset(pid, o) {
    var p = { blocs: BASE.slice() };
    return p.blocs.map(function (id) { return { id: id, on: true }; })
      .concat(BLOCS.filter(function (b) { return p.blocs.indexOf(b.id) < 0; }).map(function (b) { return { id: b.id, on: false }; }));
  }
  function lire() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { s = null; }
    if (!s || !s.profil) return null;
    if (s.profil !== 'base') {
      if (!ANCIENS[s.profil]) return null;
      var o = ANCIENS[s.profil]; s.choisi = s.profil !== 'tout' || !!s.perso;
      s.options = { debutant: !!o.debutant, budget: !!o.budget, equilibre: !!o.equilibre };
      if (s.profil === 'famille') s.famille = true;
      s.profil = 'base'; s.v = 2; ecrire(s);
    }
    s.options = s.options || {};
    /* blocs inconnus retirés, blocs manquants ajoutés à la fin (masqués) : ils seront annoncés comme nouveautés */
    var vus = {};
    s.blocs = (s.blocs || []).filter(function (x) { if (!bloc(x.id) || vus[x.id]) return false; vus[x.id] = 1; return true; });
    BLOCS.forEach(function (b) { if (!vus[b.id]) s.blocs.push({ id: b.id, on: false }); });
    s.connus = s.connus || BLOCS.map(function (b) { return b.id; });
    /* accueil non modifié : il suit toujours la version actuelle de son profil */
    if (!s.perso) { var connus = s.connus; s.blocs = preset('base', s.options); s.blocs.forEach(function (x) { if (connus.indexOf(x.id) < 0) x.on = false; }); }
    s.blocs.forEach(function (x) { if (bloc(x.id).bientot) x.on = false; });
    return s;
  }
  function ecrire(s) { try { localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) {} }
  function neuf(o) { return { v: 2, profil: 'base', options: o || {}, choisi: true, perso: false, blocs: preset('base', o), connus: BLOCS.map(function (b) { return b.id; }) }; }
  function choisirProfil(pid) { var o = ANCIENS[pid] || {}, s = neuf({ debutant: !!o.debutant, budget: !!o.budget, equilibre: !!o.equilibre }); ecrire(s); return s; }
  /* options lues directement (avant ou sans CookAccueil.lire), anciens profils compris */
  function options() {
    var s = null; try { s = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) {}
    if (!s) return {}; if (s.options) return s.options; return ANCIENS[s.profil] || {};
  }
  /* nouveautés : blocs que l'utilisateur ne connaît pas encore.
     S'il n'a rien modifié et que son profil prévoit le bloc, il apparaît tout seul (et reste annoncé). */
  function nouveautes(s) {
    var p = { blocs: preset('base', s.options).filter(function (x) { return x.on; }).map(function (x) { return x.id; }) }, out = [];
    BLOCS.forEach(function (b) {
      if (b.bientot || s.connus.indexOf(b.id) >= 0) return;
      var x = s.blocs.filter(function (y) { return y.id === b.id; })[0];
      if (!s.perso && p.blocs.indexOf(b.id) >= 0) s.blocs = preset('base', s.options);
      out.push({ bloc: b, affiche: !!(x && x.on) || (!s.perso && p.blocs.indexOf(b.id) >= 0) });
    });
    return out;
  }
  function marquerConnu(s, id, ajouter) {
    if (s.connus.indexOf(id) < 0) s.connus.push(id);
    if (ajouter) {
      s.blocs = s.blocs.filter(function (x) { return x.id !== id; }); s.blocs.push({ id: id, on: true }); s.perso = true;
    }
    ecrire(s);
  }

  /* 13/12/2026 : option « Je débute » = recettes simples et rapides d'abord (Livre, accueil, Planificateur).
     niveau : 0 facile, 1 moyen ou non renseigné, 2 difficile ; duree : minutes, inconnue = à la fin. */
  function niveau(d) { d = String(d || ''); return /difficile/i.test(d) ? 2 : /moyen/i.test(d) ? 1 : /facile/i.test(d) ? 0 : 1; }
  function duree(m) { return m == null || !(m >= 0) ? 9999 : +m; }
  /* 23/12/2026 : lien « Présentation de Poelita » vers la vitrine : même texte et même format partout (accueil, Mes outils) */
  function lienVitrine() {
    if (!document.getElementById('vitCss')) {
      var st = document.createElement('style'); st.id = 'vitCss';
      st.textContent = 'a.lien-vit{display:block;text-align:center;margin-top:4px;color:#0b4f59;font-size:1rem;line-height:1.5;font-weight:800;text-underline-offset:3px}';
      document.head.appendChild(st);
    }
    var a = document.createElement('a'); a.className = 'lien-vit'; a.href = 'presentation.html?vitrine=1'; a.textContent = '👀 Présentation de Poelita';
    return a;
  }
  window.CookAccueil = { lienVitrine: lienVitrine, niveau: niveau, duree: duree, BLOCS: BLOCS, PROFILS: PROFILS, OPTIONS: OPTIONS, options: options, neuf: neuf, bloc: bloc, profil: profil, preset: preset, lire: lire, ecrire: ecrire, choisirProfil: choisirProfil, nouveautes: nouveautes, marquerConnu: marquerConnu };
})();
