/* Poelita — restes d'une recette (15/12/2026) : repère ce qu'une recette laisse de côté (ex. jaunes sans les blancs)
   et propose la fiche Anti-gaspi dédiée. Partagé : une seule table RESTES pour toute l'appli.
   Ajouter un cas = une ligne dans RESTES (fiche = id d'une fiche de cookapli/anti-gaspi.html). */
(function () {
  var norm = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').toLowerCase(); };
  /* « blanc »/« jaune » d'œuf utilisé dans le texte : avec un article ou un nombre devant (pas « roux blanc », « vin blanc »,
     « oignon jaune »), et pas « blanc de poulet / de poireau » (16/12/2026) */
  var DET = "(?:\\b(?:les?|la|des|du|un|deux|trois|quatre|cinq|six|\\d+)\\s+|\\bl')";
  var JAUNE = new RegExp(DET + "jaunes?\\b|\\bjaunes? d'?\\s?oeufs?|\\boeufs?\\s*\\(\\s*jaunes?");
  var BLANC = new RegExp(DET + "blancs?\\b(?!\\s+(?:de|d')\\s?(?:poulet|poireaux?|dinde|volaille|seiche|calmar))|\\bblancs? d'?\\s?oeufs?|\\boeufs?\\s*\\(\\s*blancs?");
  var RESTES = [
    { si: /\bjaunes? d'?\s?oeufs?|\boeufs?\s*\(\s*jaunes?\s*(?:seulement|uniquement)?\s*\)/, sauf: BLANC, x: "blancs d'œufs", fiche: 'blanc-oeuf' },
    { si: /\bblancs? d'?\s?oeufs?|\boeufs?\s*\(\s*blancs?\s*(?:seulement|uniquement)?\s*\)/, sauf: JAUNE, x: "jaunes d'œufs", fiche: 'jaune-oeuf' },
    /* 26/12/2026 : fraises fraîches → queues (fiche « Queues de fraises ») ; pas si la recette les utilise */
    { si: /\bg de fraises?\b(?!\s+surgel)/, sauf: /queues? de fraises?/, x: 'queues de fraises', fem: 1, fiche: 'queues-fraises' },
    /* 28/12/2026 : pot-au-feu → bouillon */
    { si: /\bos a moelle\b/, sauf: /$^/, x: 'bouillon', sing: 1, fiche: 'soupe-bouillon' }
  ];
  /* phrases qui citent l'autre partie de l'œuf sans l'utiliser : séparation, « réserver les jaunes… » */
  var NEUTRE = [
    /separ\w*\s+(?:les?|la|l')\s?(?:blancs?|jaunes?)(?:\s+d'?\s?oeufs?)?\s+(?:des?|du|de la|de l'|et\s+(?:les?|l'))\s?(?:blancs?|jaunes?)(?:\s+d'?\s?oeufs?)?/g,
    /(?:pour\s+)?(?:ne\s+)?(?:garder|conserver)\s+que\s+(?:les?|l')\s?(?:blancs?|jaunes?)/g,
    /reserv\w*\s+(?:les?|l')\s?(?:blancs?|jaunes?)[^.|\n]*/g
  ];
  var norm2 = function (s) { return norm(s).replace(/[’`]/g, "'"); };
  /* ligne « Pour l'utilisation du … restant, n'oublie pas de visiter la page Anti-gaspi » écrite dans la fiche elle-même */
  function manuel(t) { return /pour l'utilisation\b.*\banti-?gaspi\b/.test(norm2(t)); }
  function manuelFiche(t) {
    var n = norm2(t);
    if (/jus (?:de|des) pois|aquafaba/.test(n)) return { x: 'jus de pois chiches', fiche: 'aquafaba' };
    if (/\bblancs?\b/.test(n)) return RESTES[0];
    if (/\bjaunes?\b/.test(n)) return RESTES[1];
    return null;
  }
  /* f = fiche du cache (ing[{t}], steps[{t}]) ; renvoie [{x, fiche}] */
  function detecter(f) {
    if (!f) return [];
    var steps = (f.steps || []).map(function (s) { return s && s.t; }), man = [];
    steps = steps.filter(function (t) { if (manuel(t)) { var m = manuelFiche(t); if (m) man.push(m); return false; } return true; });
    var ing = norm2((f.ing || []).map(function (i) { return i && i.t; }).join(' \n '));
    var tout = ing + ' \n ' + norm2(steps.join(' \n '));
    NEUTRE.forEach(function (re) { tout = tout.replace(re, ' '); });
    var l = RESTES.filter(function (r) { return r.si.test(ing) && !r.sauf.test(tout); });
    /* 17/12/2026 : blancs ET jaunes comptés dans les ingrédients (ex. « 3 oeufs (3 blancs + 2 jaunes) » + « 5 blancs d'oeufs ») :
       s'il y a plus de blancs que de jaunes, il reste des jaunes (et inversement) — Gâteau nuage au chocolat */
    var nb = 0, nj = 0;
    ing.replace(/\b(\d+)\s+(blancs?|jaunes?)\b(?!\s+(?:de|d')\s?(?:poulet|poireaux?|dinde|volaille))/g, function (_, n, p) { if (p[0] === 'b') nb += +n; else nj += +n; return _; });
    if (nb && nj && nb !== nj) {
      var r2 = nb > nj ? RESTES[1] : RESTES[0];
      l = l.filter(function (r) { return r !== RESTES[0] && r !== RESTES[1]; }).concat([r2]);
    }
    man.forEach(function (m) { if (l.every(function (r) { return r.fiche !== m.fiche; })) l.push(m); });
    return l;
  }
  /* bloc à afficher sous la recette ; base = chemin vers cookapli/ depuis la page */
  function bloc(f, base) {
    var l = detecter(f); if (!l.length) return null;
    var d = document.createElement('div'); d.className = 'freste';
    d.innerHTML = l.map(function (r) {
      return '<p>♻️ Pour l’utilisation ' + (r.sing ? 'du ' : 'des ') + r.x + (r.sing ? ' restant, ' : r.fem ? ' restantes, ' : ' restants, ') + 'n’oublie pas de visiter la page <a href="' + (base || '../cookapli/') + 'anti-gaspi.html#' + r.fiche + '">Anti-gaspi</a>.</p>';
    }).join('');
    return d;
  }
  window.CookRestes = { detecter: detecter, bloc: bloc, manuel: manuel };
})();
