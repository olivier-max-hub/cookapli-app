/* Poelita — recettes avec de l'alcool : avertissement et version sans alcool ajouté (26/12/2026).
   Les fiches du Livre (Google Docs) ne changent pas : la version sans alcool est décrite ici, recette par recette,
   et appliquée à la lecture quand « Sans alcool » est coché dans Mes outils (filtres.js). Ingrédients, courses, réserves,
   budget, calories et étapes suivent donc tous la version sans alcool, sur toutes les pages.
   Pour chaque recette (clé = adresse de la fiche) :
     d : la phrase affichée sur la fiche ;
     i : ce qui remplace la ligne d'ingrédient contenant de l'alcool ([] = on la retire) ;
     e : [[texte d'origine, texte de remplacement], …] dans les étapes.
   S'il reste de l'alcool après remplacement (fiche modifiée depuis), la version n'est plus proposée et la recette
   est écartée par l'option. Une nouvelle recette avec de l'alcool est donc écartée tant qu'elle n'est pas ajoutée ici.
   Toujours du citron et jamais de vinaigre, de vin désalcoolisé ni d'extrait de vanille : ils peuvent contenir de l'alcool.
   À charger après filtres.js.
   27/12/2026 : même principe pour « Sans gluten », voir GLUTEN plus bas. */
(function () {
  var F = window.CookFiltres; if (!F) return;
  var BLANC10 = ['10 cl de bouillon de légumes', '1 c. à café de jus de citron'], FAC = ' (facultatif)';
  var DBLANC10 = 'remplace le vin blanc par 10 cl de bouillon de légumes et 1 c. à café de jus de citron.';
  var VIN_EVAPORE = [['le vin blanc', 'le bouillon citronné']];
  var V = {
    /* entrées */
    'ballotin-de-foie-gras-de-canard': { d: 'remplace le porto par la même quantité de jus de raisin rouge.', i: ['5 ml de jus de raisin rouge'],
      e: [[/imbibe légèrement d.alcool, il peu.? s.agir aussi de vin doux ou de cognac,/, 'imbibe légèrement de jus de raisin,']] },
    'tartare-de-saumon-fume': { d: 'remplace le vermouth par 1 c. à s. de jus de raisin blanc et 1 c. à s. de jus de citron.', i: ['1 c. à s. de jus de raisin blanc', '1 c. à s. de jus de citron'] },
    'pate-de-foies-de-volailles': { d: 'remplace le cognac par 5 cl de jus de pomme.', i: ['5 cl de jus de pomme'], e: [['le cognac', 'le jus de pomme']] },
    'huitres-chaudes-au-sabayon': { d: 'remplace le vin blanc par 12 cl d’eau et 1 c. à soupe de jus de citron.', i: ['12 cl d’eau', '1 c. à soupe de jus de citron'],
      e: [['de vin blanc', 'd’eau citronnée'], ['jus et vin blanc', 'jus et eau citronnée']] },
    'mousse-de-thon': { d: 'prends une gelée nature, sans madère.', i: ['1 sachet de gelée nature (gélatine)'], e: [['la gelée au madère', 'la gelée']] },
    /* plats */
    'cassolette-de-noix-de-saint-jacques-et-fruits-de-mer': { d: 'remplace le vin blanc par 16 cl de bouillon de légumes et 2 c. à café de jus de citron.', i: ['16 cl de bouillon de légumes', '2 c. à café de jus de citron'], e: [['le Vin Blanc', 'le bouillon citronné']] },
    'coq-au-vin-simone': { d: 'remplace le vin blanc par 45 cl de bouillon de volaille et 2 c. à soupe de jus de citron.', i: ['45 cl de bouillon de volaille', '2 c. à soupe de jus de citron'], e: [['avec le vin', 'avec le bouillon citronné']] },
    'vols-au-vent-aux-fruits-de-mer': { d: 'remplace le vin blanc par 18 cl de bouillon de volaille et 2 c. à café de jus de citron.', i: ['18 cl de bouillon de volaille', '2 c. à café de jus de citron'], e: [['le Vin blanc', '18 cl de bouillon citronné']] },
    'la-tourte-du-vendangeur': { d: 'remplace le vin blanc par 8 cl de bouillon de volaille et 1 c. à café de jus de citron.', i: ['8 cl de bouillon de volaille', '1 c. à café de jus de citron'], e: [['le vin blanc', 'le bouillon citronné']] },
    'poelee-de-courge-butternut-et-de-poulet': { d: 'remplace le vin blanc par 10 cl de bouillon de volaille et 1 c. à café de jus de citron.', i: ['10 cl de bouillon de volaille', '1 c. à café de jus de citron'], e: [['le vin', 'le bouillon citronné']] },
    'bourguignon-de-champignons-et-tofu-fume-au-vin-rouge': { d: 'remplace le vin rouge par 20 cl de bouillon de légumes, 5 cl de jus de raisin rouge et 1 c. à soupe de jus de citron.', i: ['20 cl de bouillon de légumes', '5 cl de jus de raisin rouge', '1 c. à soupe de jus de citron'], e: [['le vin rouge et le bouillon de légumes', 'le bouillon de légumes, le jus de raisin et le jus de citron']] },
    'b-uf-bourguignon': { d: 'remplace le vin rouge par 60 cl de bouillon de bœuf, 15 cl de jus de raisin rouge et 2 c. à soupe de jus de citron.', i: ['60 cl de bouillon de bœuf', '15 cl de jus de raisin rouge', '2 c. à soupe de jus de citron'], e: [['le vin rouge, le bouillon', 'le bouillon, le jus de raisin, le jus de citron']] },
    'choucroute-alsacienne': { d: 'remplace le vin blanc par 40 cl de bouillon de volaille et 10 cl de jus de pomme.', i: ['40 cl de bouillon de volaille', '10 cl de jus de pomme'], e: [['Verser le vin', 'Verser le bouillon et le jus de pomme']] },
    'saute-de-porc-aux-petits-pois-et-carottes': { d: 'remplace le vin blanc par 10 cl de bouillon de volaille et 1 c. à café de jus de citron.', i: ['100 ml de bouillon de volaille', '1 c. à café de jus de citron'], e: [['le vin blanc et le bouillon', 'le bouillon et le jus de citron']] },
    'poulet-mijote-aux-artichauts-et-aux-olives': { d: 'remplace le vin blanc par 10 cl de bouillon de volaille et 1 c. à café de jus de citron.', i: ['10 cl de bouillon de volaille', '1 c. à café de jus de citron'], e: VIN_EVAPORE },
    'tartiflette': { d: 'ne mets pas le vin blanc, il est facultatif.', i: [], e: [[' et le vin blanc', '']] },
    'moules-marinieres': { d: 'remplace le vin blanc par 12 cl d’eau et 1 c. à soupe de jus de citron.', i: ['12 cl d’eau', '1 c. à soupe de jus de citron'], e: [['le vin', 'l’eau et le jus de citron']] },
    'baekehoffe': { d: 'remplace le vin blanc par 45 cl de bouillon de légumes et 2 c. à soupe de jus de citron.', i: ['45 cl de bouillon de légumes', '2 c. à soupe de jus de citron'], e: [['un peu de vin blanc', 'un peu de bouillon froid et le jus de citron'], ['le vin blanc', 'le reste du bouillon']] },
    'spaghetti-bolognaise-classique-au-b-uf': { d: 'remplace le vin rouge, facultatif, par 10 cl de bouillon de légumes.', i: ['10 cl de bouillon de légumes' + FAC], e: [['le vin rouge', 'le bouillon']] },
    /* risottos */
    'risotto-cremeux-aux-champignons-forestiers-et-thym': { d: DBLANC10, i: BLANC10, e: [['au vin blanc', 'au bouillon citronné']] },
    'risotto-aux-petits-pois-et-au-parmesan': { d: DBLANC10, i: BLANC10, e: VIN_EVAPORE },
    'risotto-cremeux-aux-asperges-et-au-parmesan': { d: DBLANC10, i: BLANC10, e: VIN_EVAPORE },
    'risotto-aux-feves-et-au-citron': { d: DBLANC10, i: [BLANC10[0] + FAC, BLANC10[1] + FAC], e: VIN_EVAPORE },
    'risotto-cremeux-a-la-mache-et-aux-champignons': { d: DBLANC10, i: [BLANC10[0] + FAC, BLANC10[1] + FAC], e: VIN_EVAPORE },
    'risotto-aux-cerises-parmesan-et-noisettes': { d: 'remplace le vin blanc par 5 cl de bouillon de légumes et ½ c. à café de jus de citron.', i: ['5 cl de bouillon de légumes' + FAC, '½ c. à café de jus de citron' + FAC], e: VIN_EVAPORE },
    /* sauces et desserts */
    'sauce-aux-airelles': { d: 'remplace le porto par 10 cl de jus de raisin rouge et 1 c. à café de jus de citron.', i: ['10 cl de jus de raisin rouge', '1 c. à café de jus de citron'], e: [['le porto', 'le jus de raisin, le jus de citron']] },
    'galette-des-rois-a-la-frangipane': { d: 'remplace le rhum ou le Grand Marnier par 1 c. à café d’eau de fleur d’oranger.', i: ['1 c. à café d’eau de fleur d’oranger'], e: [['le rhum', 'l’eau de fleur d’oranger']] },
    'creme-frangipane-pour-galette-des-rois': { d: 'remplace le rhum par 1 c. à café d’eau de fleur d’oranger.', i: ['1 c. à café d’eau de fleur d’oranger'] },
    'tartelette-pomme-et-amandes': { d: 'remplace le rhum par 1 c. à café d’eau de fleur d’oranger.', i: ['1 c. à café d’eau de fleur d’oranger'] },
    'gateau-antillais-ananas-et-rhum': { d: 'remplace le rhum par 8 cl de jus d’ananas et 1 sachet de sucre vanillé.', i: ['8 cl de jus d’ananas', '1 sachet de sucre vanillé'], e: [['le Rhum', 'le jus d’ananas, le sucre vanillé']] },
    'gateau-aux-noix': { d: 'remplace le vin blanc par la même quantité de jus de pomme.', i: ['1 verre de jus de pomme'], e: [['le vin blanc', 'le jus de pomme']] },
    'gateau-foret-noire': { d: 'prends un sirop de sucre nature, ou le jus des cerises au sirop.', i: ['15 cl de sirop de sucre nature'] },
    'nougat-glace': { d: 'remplace le rhum par 3 c. à s. de jus d’orange.', i: ['3 c. à s. de jus d’orange'], e: [['le rhum', 'le jus d’orange']] },
    'tirami-su': { d: 'ne mets pas l’Amaretto, il est facultatif.', i: [], e: [[/ et l.Amaretto \(ou pas\)/, '']] },
    'macarons-au-champagne-rose-et-aux-fraises': { d: 'remplace le champagne par 25 cl de jus de raisin pétillant, et ne mets pas les 10 g de sucre glace de la garniture.', i: ['25 cl de jus de raisin pétillant'],
      retire: /^10 g de sucre glace/, e: [['de champagne rosé', 'de jus de raisin pétillant'], ['l’agar-agar et le sucre glace', 'l’agar-agar'], ['du champagne', 'du jus de raisin']] },
    'kugelhopf': { d: 'laisse mariner les raisins dans un peu de jus d’orange, pas dans le rhum ni le kirsch.', e: [['le rhum ou le kirsch', 'un peu de jus d’orange']] }
  };
  var AVERT = '🍷 Cette recette contient de l’alcool. La cuisson n’en élimine qu’une partie : recette déconseillée aux enfants, pendant la grossesse et l’allaitement, et à toute personne qui doit éviter l’alcool.';
  var TRACES = '⚠️ « Sans alcool » veut dire sans alcool ajouté, pas zéro trace. Vinaigre, sauce soja, extrait de vanille, pâtes toutes prêtes ou boissons dites « sans alcool » peuvent en contenir : lis les étiquettes. Si tu dois l’éviter totalement (grossesse, traitement, sevrage), demande l’avis de ton médecin ou de ton pharmacien.';
  var EXTRAIT = 'l’extrait de vanille, les arômes et les essences sont souvent à base d’alcool. Prends plutôt une gousse, de la vanille en poudre ou du sucre vanillé.';
  function txt(x) { return typeof x === 'string' ? x : (x && x.t) || ''; }
  /* 27/12/2026 : plats vegan que seuls le bouillon ou la sauce soja écartaient du « sans gluten » (fiches relues une à une).
     Option « Sans gluten » cochée : la ligne devient « bouillon de légumes sans gluten » ou « sauce soja sans gluten », partout (fiche, courses…).
     e : remplacements dans les étapes ; plus : ingrédient cité dans les étapes mais absent de la liste ; note : autre produit du commerce à vérifier.
     S'il reste du gluten (fiche modifiée depuis), la recette est de nouveau écartée. */
  var GLUTEN = {
    'chili-sin-carne-aux-haricots-rouges-et-proteines-de-soja': { plus: '25 cl de bouillon de légumes sans gluten', note: 'les protéines de soja' },
    'tomates-farcies-vegetales': { note: 'les protéines de soja' },
    'curry-de-brocoli-et-lentilles-corail': {},
    'curry-de-lentilles-corail-aux-epinards': {},
    'curry-de-lentilles-corail-et-legumes': {},
    'tajine-de-legumes-abricots-et-pois-chiches': { e: [['semoule complète ou boulgour', 'riz complet ou quinoa']] },
    'curry-de-chou-frise-et-pois-chiches-au-lait-de-coco': {},
    'curry-de-choux-de-bruxelles-et-lentilles-corail': {},
    'curry-de-feves-au-lait-de-coco': {},
    'pad-thai-vegetal-au-tofu-marine-et-cacahuetes': {},
    'poelee-de-tofu-brocoli-et-noix-de-cajou': {},
    'poelee-de-choux-de-bruxelles-champignons-et-tofu-fume': { note: 'le tofu fumé' },
    'tofu-saute-au-pamplemousse-et-aux-legumes-croquants': {},
    'tofu-saute-aux-legumes': { note: 'la poêlée de légumes surgelés' }
  };
  function coche(id) { return F.lire().indexOf(id) >= 0; }
  function sansGluten(slug, f) {
    var g = GLUTEN[slug]; if (!g || !f || !f.ing) return null; if (f.sg) return f;
    var c = {}, k; for (k in f) c[k] = f[k];
    c.sg = 1;
    c.ing = f.ing.map(function (x) { var t = txt(x), n = t.replace(/(bouillons? de l[ée]gumes|sauce soja)(?! sans gluten)/gi, '$1 sans gluten'); if (n === t) return x; var y = {}, j; if (typeof x === 'object') for (j in x) y[j] = x[j]; y.t = n; return y; });
    if (g.e && f.steps) c.steps = f.steps.map(function (x) { var t = txt(x), n = remplacer(t, g.e); return n === t ? x : { t: n }; });
    if (g.plus) { c.ing.push({ t: g.plus }); if (f.al) c.al = f.al.filter(function (a) { return a !== 'gluten'; }); }
    return F.raisons(F.texteFiche('', c, ''), ['gluten']).length ? null : c;
  }
  /* note de la fiche recette, quand l'option « Sans gluten » est cochée : { sans, avert } ou null */
  function blocGluten(slug, f) {
    var g = GLUTEN[slug]; if (!g || !f || !f.sg) return null;
    var soja = f.ing.some(function (x) { return /sauce soja sans gluten/i.test(txt(x)); });
    return { sans: 'Version sans gluten : prends ' + (soja ? 'une sauce soja' : 'un bouillon de légumes') + ' « sans gluten ».',
      avert: '⚠️ ' + (soja ? 'La plupart des sauces soja contiennent du blé' : 'Beaucoup de bouillons cubes contiennent du gluten') + '. Vérifie aussi l’étiquette pour ' + (g.note ? g.note + ' et ' : '') + 'les épices.' };
  }
  function selActif() { return coche('sel') && !!window.CookSansSel; } /* 28/12/2026 : sel retiré en dernier, sur la version sans alcool ou sans gluten (sanssel.js) */
  function actif() { return coche('alcool') || coche('gluten') || selActif(); } /* une version adaptée est à appliquer */
  function actifAlcool() { return F.lire().indexOf('alcool') >= 0; }
  function contient(f) { return !!f && (f.ing || []).concat(f.steps || []).some(function (x) { return F.alcool(txt(x)); }); }
  /* « l'eau » et « l’eau » : les deux apostrophes sont dans les fiches */
  function motif(m) { return typeof m !== 'string' ? m : new RegExp(m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "['’]"), 'g'); }
  function remplacer(t, e) { e.forEach(function (p) { t = t.replace(motif(p[0]), p[1]); }); return t; }
  /* copie de la fiche sans alcool ajouté (sa: 1), ou null s'il n'y a pas de version ou s'il reste de l'alcool */
  var MEMO = typeof WeakMap === 'function' ? new WeakMap() : null;
  function version(slug, f) {
    var v = V[slug]; if (!v || !f || !f.ing) return null; if (f.sa) return f;
    if (MEMO && MEMO.has(f)) return MEMO.get(f);
    var ing = [], c = {}, k;
    f.ing.forEach(function (x) { var t = txt(x);
      if (v.retire && v.retire.test(t)) return;
      if (v.i && F.alcool(t)) v.i.forEach(function (n) { ing.push({ t: n }); }); else ing.push(x); });
    for (k in f) c[k] = f[k];
    c.ing = ing; c.sa = 1;
    if (f.steps) c.steps = f.steps.map(function (x) { var t = txt(x), n = v.e ? remplacer(t, v.e) : t, y = {}, j; if (n === t) return x; if (typeof x === 'object') for (j in x) y[j] = x[j]; y.t = n; return y; });
    var r = contient(c) ? null : c;
    if (MEMO) MEMO.set(f, r);
    return r;
  }
  /* fiche à utiliser partout : version sans alcool ou sans gluten si l'option est cochée, sinon la fiche telle quelle */
  function fiche(slug, f) { if (f && V[slug] && actifAlcool()) f = version(slug, f) || f; if (f && GLUTEN[slug] && coche('gluten')) f = sansGluten(slug, f) || f; if (f && selActif()) f = window.CookSansSel.version(slug, f); return f; }
  function fiches(T) { if (!T || !actif()) return T; var o = {}, s; for (s in T) o[s] = T[s]; if (selActif()) { for (s in o) o[s] = fiche(s, o[s]); return o; } for (s in V) if (o[s]) o[s] = fiche(s, o[s]); for (s in GLUTEN) if (o[s]) o[s] = fiche(s, o[s]); return o; }
  /* bloc de la fiche recette : { titre, texte, option } ou null */
  function bloc(slug, f) {
    if (!f) return null; var on = actifAlcool(), v = V[slug], ok = v && (f.sa || version(slug, f));
    var ex = on && (f.ing || []).some(function (x) { return /\b(?:extrait|essence|ar[oô]me)s? (?:de |d.)/i.test(txt(x)) || /vanille liquide/i.test(txt(x)); });
    if (on && !contient(f) && (ok || ex)) return { sans: ok ? 'Version sans alcool : ' + v.d : '', extrait: ex ? 'À savoir : ' + EXTRAIT : '', traces: TRACES };
    if (!contient(f) && !(ok && !on)) return null;
    return { avert: AVERT, sans: ok ? 'Version sans alcool : ' + v.d : '', traces: ok ? TRACES : '', option: !on && !!ok };
  }
  window.CookSansAlcool = { V: V, actif: actif, contient: contient, version: version, fiche: fiche, fiches: fiches, bloc: bloc, sansGluten: sansGluten, blocGluten: blocGluten, AVERT: AVERT, TRACES: TRACES };
})();
