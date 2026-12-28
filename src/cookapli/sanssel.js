/* Poelita — option « Sans sel ajouté » (28/12/2026, demande d'Olivier).
   Les fiches du Livre (Google Docs) ne changent pas : à la lecture, quand l'option est cochée, le sel est retiré des ingrédients
   et des étapes (sansalcool.js appelle ce fichier : toutes les pages suivent). Le reste vient de règles, plus EXCEPTIONS,
   recette par recette, là où le sel joue un rôle (dégorger, lit de gros sel, pâte levée…).
   Recettes salées par nature (fromage, charcuterie, sauce soja…) : CookFiltres.sel (filtres.js) ; elles gardent leur place en dernier
   dans le Livre avec un avertissement et ne sont jamais proposées d'office.
   Une phrase modifiée ici change le texte lu par les chefs : refaire un lot de voix (generer-voix.html).
   À charger avant sansalcool.js, après filtres.js. */
(function () {
  var F = window.CookFiltres; if (!F) return;
  function txt(x) { return typeof x === 'string' ? x : (x && x.t || ''); }
  function copie(x, t) { var y = {}, j; if (typeof x === 'object') for (j in x) y[j] = x[j]; y.t = t; return y; }
  function maj(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var A_SEL = /\bsel\b|(?:^|[^a-zà-ÿ])(?:des|re)?sal(?:er|ez|e|é|ée|és|ées)(?![a-zà-ÿ])|assaisonnement/i;

  /* ---------- ingrédients ---------- */
  var BOUILLON = /(bouillons?(?: cubes?)?(?: (?:de|d[’'])\s?(?:l[ée]gumes?|volailles?|poulet|poule|b(?:œ|oe)uf|poisson))?(?:(?: certifié)? sans gluten)?|fonds? de (?:veau|volaille)|fumet de poisson)(?! ?sans sel)/i;
  function ingredient(t) {
    var y = t.replace(/\s*,\s*$/, '');
    if (y !== t && !/\bsel\b/i.test(y)) y = t;
    if (/demi[- ]sel/i.test(y) && !/beurre/i.test(y)) return t; /* viande demi-sel : recette salée par nature */
    if (/beurre/i.test(y) && /demi[- ]sel|sal[ée]|sel de gu/i.test(y)) return y.replace(/(beurre)(?: breton)?,?(?: de préférence)?(?: légèrement)? \(?(?:demi[- ]sel|salé|au sel de guérande)\)?/i, '$1 doux');
    if (/\bsel\b/i.test(y) && !/sans sel/i.test(y)) {
      /* « Persil, sel et poivre » -> « Persil, poivre » ; une ligne de sel seul disparaît */
      var p = y.split(/\s*[,+]\s*(?:et\s+)?|\s+et\s+/).filter(function (x) { return x && !/\bsel\b/i.test(x); }).map(function (x) { return x.replace(/^(?:du|de la|des) (?=poivre|muscade)/i, ''); });
      if (!p.length) return null;
      return maj(p.length > 1 ? p.slice(0, -1).join(', ') + ' et ' + p[p.length - 1] : p[0]);
    }
    if (/sans sel/i.test(y)) return y;
    if (/aquafaba|dashi/i.test(y)) return y;
    if (/bouillon de poisson ou de crevettes/i.test(y)) return y.replace(/(ou de crevettes)/i, '$1 sans sel ajouté');
    if (BOUILLON.test(y)) return y.replace(BOUILLON, '$1 sans sel ajouté');
    if (/\b(?:en conserve|en bo[iî]tes?|bo[iî]tes? de|conserve de)\b/i.test(y) && !/lait|cr[eè]me|coco|fruit|ananas|p[êe]che|poire|litchi|levure/i.test(y)) return y.replace(/\s*(\([^)]*\))?\s*$/, function (m, a) { return ' sans sel ajouté' + (a ? ' ' + a : ''); });
    return y;
  }

  /* ---------- étapes ---------- */
  var Q = '(?:une? |la |le |du |de |d[’\']|un peu de |2 )?(?:(?:bonne|belle|petite|toute petite) )?(?:pinc[ée]es? de |pointe de |peu de )?(?:gros |fleur de )?[Ss]el(?: fin| gris| de mer)?';
  var FIN = '(?=\\s*(?:[.,;:)!]|$| et | puis | dans | avant | selon | pour | avec | jusqu| au | à | sur | si ))';
  var AJUSTE = { er: 'ajuster', ez: 'ajustez', e: 'ajuste' };
  var REGLES = [
    [new RegExp(',? (?:et |puis )?ajoute[rz]? ' + Q + '(?=, puis )', 'g'), ''],
    [/ mais (?:ne pas|sans) saler(?=[.,])/g, ''],
    /* « le curry, le sel et le poivre » -> « le curry et le poivre » */
    [new RegExp(', ' + Q + ',? et (?=(?:du|de la|de|le|la|les|des|un|une|quelques|beaucoup) |[dl][’\'])', 'g'), ' et '],
    [/une (?:bonne )?pinc[ée]e de sel et de poivre/g, 'une pincée de poivre'],
    [/Sal(?:er|ez|e)(?: très)? peu,? ?(?:car|:|la|les)[^.!?]*[.!?]?/g, ''],
    [new RegExp(' (?:avec|en y mettant|en ajoutant) ' + Q + '(?= et ajout| pour |[.,]|$)', 'g'), ''],
    [/([Bb]eurre) (?:demi[- ]sel|salé)/g, '$1 doux'],
    /* « saler et poivrer » (toutes les formes) -> « poivrer » */
    [/(^|[^A-Za-zÀ-ÿ])([Ss])al(er|ez|e)(?:-(?:les|le|la))?(?: légèrement| bien| peu| très peu)?(?:,| et|, puis| puis) (?:de )?([Pp])oivr/g, function (m, a, s, f, p) { return a + (s === 'S' ? 'P' : 'p') + 'oivr'; }],
    [/([Pp]oivr(?:er|ez|e))(?:,| et|, puis) saler(?: légèrement)?/g, '$1'], [/([Pp]oivr(?:ez|e))(?:,| et) sale[z]?(?![a-zà-ÿ])/g, '$1'],
    [/((?:eau|casserole)(?: d[’']eau)?(?: bien| très)?(?: bouillante| frémissante| froide| chaude)?(?:,)?)(?: et)?(?: légèrement| bien| très légèrement)? salée(?![- ]sucr)/gi, '$1'],
    /* « rectifier l'assaisonnement » : le chef propose autre chose que le sel */
    [/([Rr]ectifi|[Aa]just|[Vv]érifi|[Cc]orrig|[Gg]oûte et ajust)(er|ez|e|iez|er)(?: légèrement)? l[’']assaisonnement(?: en sel(?: et (?:en )?poivre)?)?(?: si (?:besoin|nécessaire))?/g, function (m, v, f) { var x = AJUSTE[f] || 'ajuste'; return (/^[RAVCG]/.test(v) ? maj(x) : x) + ' avec des herbes, des épices ou du citron'; }],
    [/([Rr]ectifi)(er|ez|e) (?:le |en )sel(?: et (?:le |en )?poivre)?/g, function (m, v, f) { var x = AJUSTE[f]; return (v.charAt(0) === 'R' ? maj(x) : x) + ' avec des herbes, des épices ou du citron'; }],
    /* « du sel et du poivre », « le sel, le poivre » -> le deuxième seul */
    [new RegExp('(^|[\\s’\'(:])' + Q + '(?:,| et|, et| ou)(?! (?:jusqu|puis|bien ))(?= ?(?:un peu de |une pointe de |une pinc[ée]e de |de la |du |le |la |les |des |de |d[’\']|l[’\'])?[a-zà-ÿœA-Z])', 'g'), function (m, a) { return a + '\u0001'; }],
    [new RegExp('(?:, et|,| et| avec|, avec| ainsi que| ou) ' + Q + FIN, 'g'), ''],
    /* « saler » seul */
    [/(^|[.!?] |, | et | puis |, puis )([Ss])al(?:er|ez|e)(?:-(?:les|le|la))?(?: légèrement| un peu| bien| très peu| peu| si besoin| au goût| selon (?:le|ton) goût)?(?=\s*(?:[.;!]|$))/g, function (m, a) { return /[.!?] /.test(a) ? a : a === '' ? '' : ''; }],
    [/(^|[^A-Za-zÀ-ÿ’'])([Ss])al(?:er|ez|e)(?: légèrement| un peu| bien| très peu| peu)?(?:, puis|,| et| puis) (?=[a-zà-ÿ])/g, function (m, a, s) { return a + (s === 'S' ? '\u0002' : ''); }],
    [/, sal(?:er|ez|e)(?= et |, )/g, ''],
  ];
  function phrase(p) {
    if (!A_SEL.test(p)) return p;
    if (/non salée?s?\b|déjà (?:beaucoup |bien |très )?salée?s?|sucrée?-salée?|sans sel/i.test(p) && !/\b[Ss]el\b(?! ajout)|[Ss]aler/.test(p)) return p;
    if (/excédent de sel/i.test(p)) return p; /* rincer les conserves : toujours utile */
    var t = p; REGLES.forEach(function (r) { t = t.replace(r[0], r[1]); });
    t = t.replace(/\u0002\s*([a-zà-ÿ])/g, function (m, c) { return c.toUpperCase(); })
      .replace(/\u0001\s*/g, '').replace(/ +([,.;])/g, '$1').replace(/,\s*,/g, ',').replace(/\s{2,}/g, ' ').replace(/^[\s,.;]+/, '').replace(/,\s*\./g, '.').trim();
    return t && t !== p ? maj(t) : t;
  }
  function etape(t) { return t.replace(/([.!?])\s+/g, '$1\u0003').split('\u0003').map(phrase).filter(function (x) { return /[a-zà-ÿ0-9]/i.test(x); }).join(' '); }

  /* ---------- recettes où une règle ne suffit pas : [[texte d'origine, texte sans sel], …] ---------- */
  var EXCEPTIONS = {
    /* faire dégorger : sans sel, c'est presser qui retire l'eau */
    'tartinade-de-radis': [[/Fais-les dégorger environ 30 minutes avec une pincée de [Ss]el\. Enfin, presse-les/, 'Presse-les dans un torchon propre']],
    'tarte-sans-pate-aux-courgettes': [[/Râper les courgettes puis les saler et les laisser dégorger une heure dans une passoire\./, 'Râper les courgettes, les laisser égoutter une heure dans une passoire, puis les presser.']],
    'beignets-de-courgette-a-la-grecque': [[/Salez-les, placez-les dans un plat à gratin pour les laissez-les dégorger une heure\./, 'Placez-les dans une passoire et laissez-les égoutter une heure.']],
    'flan-de-courgette-au-chevre-frais': [[/ajouter 2 pincées de [Ss]el et réserver 15 minutes/, 'réserver 15 minutes dans une passoire']],
    /* sel qui ne se mange pas : lit de cuisson, nettoyage */
    'huitres-chaudes-au-sabayon': [[/faire un lit de gros sel/, 'faire un lit de papier aluminium froissé']],
    'crosnes-poeles-aux-champignons-et-au-persil': [[/dans un torchon propre avec du gros sel pour/, 'dans un torchon propre pour']],
    'filet-de-poulet-aux-crosnes-et-a-la-creme': [[/en les frottant avec du gros sel/, 'en les frottant dans un torchon propre']],
    /* pâtes */
    'pates-fraiches': [[/1 Litre d.eau pour 100g de pâtes et 10g de sel\./, '1 Litre d’eau pour 100g de pâtes.']],
    'pate-a-pizza': [[/Mettre le sel puis l.huile d.olive dans la farine/, 'Mettre l’huile d’olive dans la farine']],
    'bretzels': [[/mettre à bouillir l'eau, une pincée de sel et le bicarbonate/, "mettre à bouillir l'eau et le bicarbonate"], [/, mettre du gros sel\./, ', puis parsemer de graines de sésame.']],
    'sables-bretons': [[/ Agrémentez d.une bonne pincée de fleur de sel\./, '']],
    /* conseils sur le sel devenus inutiles */
    'veloute-de-petits-pois-a-la-menthe': [[/Assaisonner mais ne pas saler car le bouillon l.est déjà\./, 'Poivrer.']],
    'croquettes-de-brocoli-et-feta': [[/Saler peu : la feta l.est déjà\./, '']],
    'champignons-farcis-aux-lentilles-et-aux-noix': [[/Poivrer et goûter avant de saler\./, 'Poivrer.']],
    'salsifis-gratines-au-saumon-fume': [[/Astuce : le saumon fumé étant déjà salé, goûte la préparation avant d['’]ajouter du sel\./, '']]
  };
  /* notes propres à une recette, affichées avec la version sans sel */
  var LEVEE = 'sans sel, la pâte lève plus vite et colle un peu plus : surveille-la.';
  var NOTES = { 'pate-a-pizza': LEVEE, 'bretzels': LEVEE, 'kugelhopf': LEVEE };

  /* le sel y aide à conserver : fiche laissée telle quelle, avec un avertissement (écartées par filtres.js) */
  var GARDE = { 'ballotin-de-foie-gras-de-canard': 1, 'boeuf-seche-thai': 1 };
  var MEMO = typeof WeakMap === 'function' ? new WeakMap() : null;
  /* copie de la fiche sans sel ajouté (ss: 1), ou la fiche telle quelle si elle n'en contient pas */
  function version(slug, f) {
    if (!f || !f.ing || f.ss || GARDE[slug]) return f;
    if (MEMO && MEMO.has(f)) return MEMO.get(f);
    var ch = false, ex = EXCEPTIONS[slug] || [], c = {}, k;
    function change(x, n) { if (n === txt(x)) return x; ch = true; return copie(x, n); }
    for (k in f) c[k] = f[k];
    c.ing = f.ing.map(function (x) { if (x.l && /:\s*$/.test(txt(x))) return x; var n = ingredient(txt(x)); if (n === null) { ch = true; return null; } return change(x, n); }).filter(Boolean);
    if (f.steps) c.steps = f.steps.map(function (x) { var t = txt(x); ex.forEach(function (p) { t = t.replace(p[0], p[1]); }); if (x.l) return change(x, t); return change(x, A_SEL.test(t) ? etape(t) : t); }).filter(function (x) { return txt(x); });
    if (f.steps && ch) c.ss = 1;
    var r = ch ? c : f; if (MEMO) MEMO.set(f, r); return r;
  }
  /* ---------- bloc de la fiche recette ---------- */
  var NOTA = 'Le sel ajouté est retiré, mais Poelita ne connaît pas la teneur en sel des produits : vérifie les étiquettes. Cette option ne remplace pas un régime prescrit par un médecin.';
  function liste(a, m) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' ' + (m || 'et') + ' ' + a[a.length - 1] : a[0] || ''; }
  /* idées pour relever, selon les ingrédients ; ce que la recette contient déjà n'est pas répété */
  var RELEVER = [
    [/saumon|cabillaud|colin|truite|thon|sardine|poisson|dorade|lieu |crevette|moule|huitre|saint jacques/, ['citron', 'aneth', 'ciboulette', 'fenouil', 'poivre']],
    [/lentille|pois chiche|haricots? (?:rouge|blanc|noir)|pois casse/, ['cumin', 'paprika', 'coriandre', 'ail', 'citron']],
    [/poulet|dinde|canard|lapin/, ['thym', 'paprika', 'citron', 'ail', 'romarin']],
    [/boeuf|veau|porc|agneau/, ['thym', 'laurier', 'ail', 'romarin', 'paprika']],
    [/tomate|aubergine|courgette|poivron/, ['basilic', 'origan', 'ail', 'thym', 'vinaigre balsamique']],
    [/courge|potimarron|butternut|carotte|patate douce|panais/, ['cumin', 'curry', 'gingembre', 'coriandre', 'muscade']],
    [/pommes? de terre|chou|gratin|poireau|epinard|creme/, ['muscade', 'thym', 'ail', 'persil', 'ciboulette']],
    [/./, ['citron', 'persil', 'ail', 'cumin', 'paprika']]];
  function relever(cat, f) {
    if (/dessert|sucr|biscuit|pr[ée]paration/i.test(cat || '')) return '';
    var t = F.norm(f.ing.map(txt).join(' ')).replace(/ bouquets? garnis? /g, ' thym laurier '), i;
    for (i = 0; i < RELEVER.length; i++) if (RELEVER[i][0].test(t)) return liste(RELEVER[i][1].filter(function (x) { return t.indexOf(' ' + F.norm(x).trim()) < 0; }).slice(0, 3), 'ou');
    return '';
  }
  /* r = recette du Livre (name, cat, slug, perso), f = fiche affichée (déjà sans sel) ; null s'il n'y a rien à dire */
  function bloc(r, f) {
    if (!f || !f.ing) return null; var s = F.sel(r.name, f);
    if (s.non) return { avert: '⚠️ Dans cette recette, le sel aide aussi à la conservation : elle n’a pas de version sans sel ajouté.', nota: 'Poelita ne connaît pas la teneur en sel des produits : vérifie les étiquettes.' };
    if (!f.ss && !s.sales.length && !s.choisir.length && !s.option.length) return null;
    var g = relever(r.cat, f), note = [NOTES[r.slug] ? maj(NOTES[r.slug]) : '', s.option.length ? 'En option, la recette propose ' + liste(s.option) + ' : c’est déjà salé, tu peux t’en passer.' : ''].filter(Boolean).join(' ');
    return { avert: s.sales.length ? '⚠️ Recette déjà salée, même sans sel ajouté : elle contient ' + liste(s.sales) + '.' : '',
      sans: f.ss ? 'Version sans sel ajouté : ' + (g ? 'pour donner du goût, ajoute par exemple ' + g + '.' : 'le sel est retiré.') : '',
      nota: NOTA, choisir: s.choisir.length ? 'À choisir sans sel ajouté : ' + liste(s.choisir) + '.' : '', note: note };
  }
  window.CookSansSel = { bloc: bloc, NOTA: NOTA, version: version, EXCEPTIONS: EXCEPTIONS, NOTES: NOTES, ingredient: ingredient, phrase: phrase, etape: etape };
})();
